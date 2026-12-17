import fs from 'fs';
import path from 'path';
import { LOG_DIR, crashWinstonLogger } from './winstonConfig';

export interface IRequestSnapshot {
  id: string;
  timestamp: string;
  method: string;
  apiRoute: string;
  userIp: string;
  user?: {
    type: 'admin' | 'b2b' | 'b2c' | 'public';
    name?: string | null;
    id?: number | string | null;
  };
  requestBody?: any;
  query?: any;
  clientPlatform?: {
    os?: string;
    browser?: string;
    device?: string;
    userAgent?: string;
  };
  headers?: Record<string, any>;
  startTimeHr: [number, number];
}

export interface ICrashReport {
  timestamp: string;
  crashReason: {
    name: string;
    message: string;
    stack?: string;
  };
  lastCall: IRequestSnapshot | null;
  inFlightRequestsCount: number;
  inFlightRequests: Array<Omit<IRequestSnapshot, 'startTimeHr'>>;
  systemInfo: {
    pid: number;
    nodeVersion: string;
    uptimeSeconds: number;
    memoryUsage: NodeJS.MemoryUsage;
  };
}

const LAST_CRASH_FILE = path.join(LOG_DIR, 'last-crash.json');

export class CrashTracker {
  private static instance: CrashTracker;
  private lastCall: IRequestSnapshot | null = null;
  private inFlightRequests: Map<string, IRequestSnapshot> = new Map();
  private initialized = false;

  private constructor() {
    this.initProcessHandlers();
  }

  public static getInstance(): CrashTracker {
    if (!CrashTracker.instance) {
      CrashTracker.instance = new CrashTracker();
    }
    return CrashTracker.instance;
  }

  /**
   * Register a new incoming request
   */
  public recordRequestStart(snapshot: IRequestSnapshot): void {
    this.lastCall = snapshot;
    this.inFlightRequests.set(snapshot.id, snapshot);
  }

  /**
   * Update request snapshot with authenticated user information if detected later in pipeline
   */
  public updateRequestUser(requestId: string, user: IRequestSnapshot['user']): void {
    const existing = this.inFlightRequests.get(requestId);
    if (existing) {
      existing.user = user;
    }
    if (this.lastCall && this.lastCall.id === requestId) {
      this.lastCall.user = user;
    }
  }

  /**
   * Unregister finished request
   */
  public recordRequestEnd(requestId: string): void {
    this.inFlightRequests.delete(requestId);
  }

  /**
   * Handle server crash / fatal error
   */
  public recordCrash(error: any, requestContext?: IRequestSnapshot): ICrashReport {
    const errObj = {
      name: error?.name || 'Error',
      message: error?.message || String(error),
      stack: error?.stack || new Error().stack,
    };

    const inFlightArray: Array<Omit<IRequestSnapshot, 'startTimeHr'>> = [];
    for (const req of this.inFlightRequests.values()) {
      const { startTimeHr, ...rest } = req;
      inFlightArray.push(rest);
    }

    const crashReport: ICrashReport = {
      timestamp: new Date().toISOString(),
      crashReason: errObj,
      lastCall: requestContext || this.lastCall,
      inFlightRequestsCount: this.inFlightRequests.size,
      inFlightRequests: inFlightArray,
      systemInfo: {
        pid: process.pid,
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryUsage: process.memoryUsage(),
      },
    };

    // Synchronously write to last-crash.json so it survives immediate process termination
    try {
      if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, { recursive: true });
      }
      fs.writeFileSync(LAST_CRASH_FILE, JSON.stringify(crashReport, null, 2), 'utf-8');
    } catch (fsErr) {
      console.error('Failed to write last-crash.json synchronously:', fsErr);
    }

    // Append to crash logger
    try {
      crashWinstonLogger.error({
        message: `CRASH DETECTED: ${errObj.message}`,
        ...crashReport,
      });
    } catch (loggerErr) {
      console.error('Failed to log crash to winston:', loggerErr);
    }

    return crashReport;
  }

  /**
   * Retrieve the last crash report if one exists
   */
  public getLastCrash(): ICrashReport | null {
    try {
      if (fs.existsSync(LAST_CRASH_FILE)) {
        const raw = fs.readFileSync(LAST_CRASH_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error reading last-crash.json:', err);
    }
    return null;
  }

  /**
   * Clear the last crash record
   */
  public clearLastCrash(): void {
    try {
      if (fs.existsSync(LAST_CRASH_FILE)) {
        fs.unlinkSync(LAST_CRASH_FILE);
      }
    } catch (err) {
      console.error('Error unlinking last-crash.json:', err);
    }
  }

  /**
   * Initialize global unhandled exception and rejection handlers
   */
  public initProcessHandlers(): void {
    if (this.initialized) return;
    this.initialized = true;

    process.on('uncaughtException', (err: Error) => {
      console.error('🔥 UNCAUGHT EXCEPTION DETECTED:', err);
      const report = this.recordCrash(err);
      console.error('Last recorded API call before crash:', JSON.stringify(report.lastCall, null, 2));
      setTimeout(() => {
        process.exit(1);
      }, 500);
    });

    process.on('unhandledRejection', (reason: any) => {
      console.error('🔥 UNHANDLED REJECTION DETECTED:', reason);
      const err = reason instanceof Error ? reason : new Error(String(reason));
      const report = this.recordCrash(err);
      console.error('Last recorded API call before crash:', JSON.stringify(report.lastCall, null, 2));
    });
  }
}
