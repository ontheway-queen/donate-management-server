import path from 'path';
import fs from 'fs';
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

export const LOG_DIR = path.resolve(process.cwd(), 'log');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// JSON line formatter
const jsonLineFormat = winston.format.printf((info) => {
  const { level, message, timestamp, ...meta } = info;
  const logEntry = {
    level,
    timestamp: timestamp || new Date().toISOString(),
    ...(typeof message === 'object' && message !== null ? message : { message }),
    ...meta,
  };
  return JSON.stringify(logEntry);
});

// Request Rotate Transport (Auto-removes files older than 7 days)
const requestRotateTransport = new DailyRotateFile({
  dirname: LOG_DIR,
  filename: 'request-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxFiles: '7d',
  zippedArchive: false,
  level: 'info',
});

// Crash / Error Rotate Transport (Auto-removes files older than 7 days)
const crashRotateTransport = new DailyRotateFile({
  dirname: LOG_DIR,
  filename: 'crash-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxFiles: '7d',
  zippedArchive: false,
  level: 'error',
});

// Winston Request Logger
export const requestWinstonLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),
    jsonLineFormat
  ),
  transports: [
    requestRotateTransport,
    // Console output for warnings and errors in dev/console
    new winston.transports.Console({
      level: 'warn',
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// Winston Crash Logger
export const crashWinstonLogger = winston.createLogger({
  level: 'error',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),
    jsonLineFormat
  ),
  transports: [
    crashRotateTransport,
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

/**
 * Clean up log files older than a given number of days (default: 7 days)
 */
export const cleanupLogsOlderThanDays = (days = 7): { deletedFiles: string[]; freedBytes: number } => {
  const result = { deletedFiles: [] as string[], freedBytes: 0 };
  if (!fs.existsSync(LOG_DIR)) return result;

  const thresholdTime = Date.now() - days * 24 * 60 * 60 * 1000;
  const files = fs.readdirSync(LOG_DIR);

  for (const file of files) {
    // Only check log and json files
    if (!file.endsWith('.log') && !file.endsWith('.json')) continue;
    // Don't delete last-crash.json unless it is also old
    const filePath = path.join(LOG_DIR, file);

    try {
      const stats = fs.statSync(filePath);
      let fileDate = stats.mtimeMs;

      // Extract date from filename if matching pattern like request-2026-10-13.log
      const dateMatch = file.match(/(\d{4}-\d{2}-\d{2})/);
      if (dateMatch) {
        const parsed = Date.parse(dateMatch[1]);
        if (!isNaN(parsed)) {
          fileDate = parsed;
        }
      }

      if (fileDate < thresholdTime) {
        fs.unlinkSync(filePath);
        result.deletedFiles.push(file);
        result.freedBytes += stats.size;
      }
    } catch (err) {
      console.error(`Error deleting old log file ${file}:`, err);
    }
  }

  return result;
};

/**
 * Delete all logs in the log directory
 */
export const clearAllLogs = (): { deletedFiles: string[]; freedBytes: number } => {
  const result = { deletedFiles: [] as string[], freedBytes: 0 };
  if (!fs.existsSync(LOG_DIR)) return result;

  const files = fs.readdirSync(LOG_DIR);
  for (const file of files) {
    const filePath = path.join(LOG_DIR, file);
    try {
      const stats = fs.statSync(filePath);
      fs.unlinkSync(filePath);
      result.deletedFiles.push(file);
      result.freedBytes += stats.size;
    } catch (err) {
      console.error(`Error deleting log file ${file}:`, err);
    }
  }

  return result;
};

// 1. Proactively run cleanup on startup
cleanupLogsOlderThanDays(7);

// 2. Schedule recurring daily background cleanup (runs every 24 hours)
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const dailyCleanupTimer = setInterval(() => {
  try {
    const res = cleanupLogsOlderThanDays(7);
    if (res.deletedFiles.length > 0) {
      console.log(
        `[Auto-Cleanup] Removed ${res.deletedFiles.length} log file(s) older than 7 days (${(res.freedBytes / 1024).toFixed(1)} KB freed).`,
      );
    }
  } catch (err) {
    console.error('Error during scheduled daily log cleanup:', err);
  }
}, CLEANUP_INTERVAL_MS);

// Allow Node.js process to exit gracefully if only this timer is active
dailyCleanupTimer.unref();
