import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import Bowser from 'bowser';
import {
  CrashTracker,
  IRequestSnapshot,
} from '../../utils/requestLogger/crashTracker';
import {
  requestWinstonLogger,
  crashWinstonLogger,
} from '../../utils/requestLogger/winstonConfig';

const SENSITIVE_KEYS = new Set([
  'password',
  'pass',
  'confirm_password',
  'new_password',
  'old_password',
  'token',
  'authorization',
  'secret',
  'jwt',
  'refresh_token',
  'card_number',
  'cvv',
  'credit_card',
]);

/**
 * Recursively sanitize sensitive keys in objects
 */
function sanitizeData(data: any, depth = 0): any {
  if (depth > 5 || data === null || data === undefined) return data;
  if (typeof data !== 'object') return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeData(item, depth + 1));
  }

  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeData(value, depth + 1);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Truncate large payloads to prevent oversized log files (> 50KB)
 */
function safelyFormatResponse(raw: any, maxBytes = 50 * 1024): any {
  if (raw === null || raw === undefined) return null;

  if (Buffer.isBuffer(raw)) {
    return `[Binary Buffer: ${raw.length} bytes]`;
  }

  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      if (raw.length > maxBytes) {
        return `${raw.substring(0, maxBytes)}... [Truncated: ${raw.length} bytes]`;
      }
      return raw;
    }
  }

  const sanitized = sanitizeData(parsed);
  let jsonStr: string;
  try {
    jsonStr = JSON.stringify(sanitized);
  } catch {
    return '[Circular or Non-Serializable Object]';
  }

  if (jsonStr && jsonStr.length > maxBytes) {
    return {
      _warning: `Response payload truncated (${jsonStr.length} bytes)`,
      sample:
        typeof sanitized === 'object' && sanitized !== null
          ? Object.keys(sanitized)
          : null,
    };
  }

  return sanitized;
}

/**
 * Extract client IP address accurately
 */
function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return (
    (req.headers['x-real-ip'] as string) ||
    req.socket?.remoteAddress ||
    req.ip ||
    'unknown'
  );
}

/**
 * Parse client platform from User-Agent
 */
function parseClientPlatform(req: Request) {
  const uaString = (req.headers['user-agent'] as string) || '';
  const parsed = uaString ? Bowser.parse(uaString) : null;

  const os = parsed?.os?.name
    ? [parsed.os.name, parsed.os.version].filter(Boolean).join(' ')
    : 'unknown';
  const browser = parsed?.browser?.name
    ? [parsed.browser.name, parsed.browser.version].filter(Boolean).join(' ')
    : 'unknown';
  const device =
    parsed?.platform?.model || parsed?.platform?.type || 'Desktop';

  return {
    os,
    browser,
    device,
    userAgent: uaString,
  };
}

/**
 * Extract authenticated user info from request
 */
function extractUserInfo(req: Request): {
  type: 'admin' | 'public';
  name: string | null;
  id: number | string | null;
  identifier?: string | null;
} {
  if (req.admin) {
    const fullName = `${req.admin.name || ''}`.trim();
    return {
      type: 'admin',
      name: fullName || req.admin.username || 'Admin',
      id: req.admin.user_id,
      identifier: req.admin.user_email || req.admin.username,
    };
  }

  return {
    type: 'public',
    name: null,
    id: null,
    identifier: null,
  };
}

/**
 * Request Logger Middleware
 */
export function requestLoggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  // 1. Exclude CORS preflight OPTIONS requests from logging
  if (req.method === 'OPTIONS') {
    return next();
  }

  // 2. Exclude request log retrieval & reset endpoints to prevent recursive log loops
  const urlPath = (req.originalUrl || req.url || '')
    .split('?')[0]
    .toLowerCase();
  if (
    urlPath.includes('/server-logs') ||
    urlPath.includes('/request-logs') ||
    urlPath.includes('/admin/logs')
  ) {
    return next();
  }

  // Extract or generate unique Request ID (compatible with client X-Request-Id headers)
  const incomingReqId =
    (req.headers['x-request-id'] as string) ||
    (req.headers['x-correlation-id'] as string);
  const requestId = incomingReqId || uuidv4();
  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startTimeHr = process.hrtime();
  const startTimeMs = Date.now();
  const timestamp = new Date(startTimeMs).toISOString();

  const userIp = getClientIp(req);
  const clientPlatform = parseClientPlatform(req);
  const sanitizedBody = sanitizeData(req.body);
  const sanitizedQuery = sanitizeData(req.query);

  const initialUser = extractUserInfo(req);

  // Snapshot for crash tracker
  const snapshot: IRequestSnapshot = {
    id: requestId,
    timestamp,
    method: req.method,
    apiRoute: req.originalUrl || req.url,
    userIp,
    user: initialUser,
    requestBody: sanitizedBody,
    query: sanitizedQuery,
    clientPlatform,
    startTimeHr,
  };

  const crashTracker = CrashTracker.getInstance();
  crashTracker.recordRequestStart(snapshot);

  // Intercept response body
  let responsePayload: any = null;
  const originalSend = res.send;
  const originalJson = res.json;

  res.send = function (body?: any): Response {
    if (responsePayload === null && body !== undefined) {
      responsePayload = body;
    }
    return originalSend.apply(this, arguments as any);
  };

  res.json = function (body?: any): Response {
    if (responsePayload === null && body !== undefined) {
      responsePayload = body;
    }
    return originalJson.apply(this, arguments as any);
  };

  let finished = false;

  const onComplete = (aborted = false) => {
    if (finished) return;
    finished = true;

    crashTracker.recordRequestEnd(requestId);

    const diff = process.hrtime(startTimeHr);
    const latencyNumber = Number((diff[0] * 1000 + diff[1] / 1e6).toFixed(2));
    const responseTime = `${latencyNumber} ms`;

    // Re-check user because auth middlewares have run during pipeline
    const finalUser = extractUserInfo(req);

    const statusCode = aborted ? 499 : res.statusCode;

    // Extract rich error details if attached by ErrorHandler, Joi validation, or HTTP status >= 400
    const errorDetails = (req as any).errorDetails;
    let errorObj = null;

    if (errorDetails) {
      errorObj = {
        name: errorDetails.name || 'Error',
        message: errorDetails.message,
        stack: errorDetails.stack || null,
        status: errorDetails.status || statusCode,
      };
    } else if (statusCode >= 400) {
      const msg =
        typeof responsePayload === 'object' && responsePayload?.message
          ? responsePayload.message
          : `HTTP Error ${statusCode}`;
      errorObj = {
        name: statusCode >= 500 ? 'InternalServerError' : 'ClientError',
        message: msg,
        status: statusCode,
      };
    }

    const logRecord = {
      id: requestId,
      timestamp: new Date().toISOString(),
      method: req.method,
      status: statusCode,
      apiRoute: req.originalUrl || req.url,
      latency: latencyNumber,
      responseTime,
      userIp,
      user: {
        type: finalUser.type,
        name: finalUser.name,
        id: finalUser.id,
        identifier: finalUser.identifier,
      },
      requestBody: sanitizedBody,
      query: sanitizedQuery,
      response: safelyFormatResponse(responsePayload),
      error: errorObj,
      clientPlatform,
      isAborted: aborted,
    };

    if (statusCode >= 500) {
      requestWinstonLogger.error(logRecord);
      // Also log 500 API errors to crash rotate file
      try {
        crashWinstonLogger.error({
          message: `API 500 ERROR: ${errorObj?.message || 'Internal Server Error'}`,
          requestId,
          apiRoute: req.originalUrl || req.url,
          method: req.method,
          error: errorObj,
        });
      } catch (crashLogErr) {
        console.error(
          'Failed to write 500 error to crash logger:',
          crashLogErr,
        );
      }
    } else if (statusCode >= 400) {
      requestWinstonLogger.warn(logRecord);
    } else {
      requestWinstonLogger.info(logRecord);
    }
  };

  res.on('finish', () => onComplete(false));
  res.on('close', () => {
    if (!res.writableEnded) {
      onComplete(true);
    }
  });

  next();
}
