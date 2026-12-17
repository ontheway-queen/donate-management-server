"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearAllLogs = exports.cleanupLogsOlderThanDays = exports.crashWinstonLogger = exports.requestWinstonLogger = exports.LOG_DIR = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const winston_1 = __importDefault(require("winston"));
const winston_daily_rotate_file_1 = __importDefault(require("winston-daily-rotate-file"));
exports.LOG_DIR = path_1.default.resolve(process.cwd(), 'log');
// Ensure log directory exists
if (!fs_1.default.existsSync(exports.LOG_DIR)) {
    fs_1.default.mkdirSync(exports.LOG_DIR, { recursive: true });
}
// JSON line formatter
const jsonLineFormat = winston_1.default.format.printf((info) => {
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
const requestRotateTransport = new winston_daily_rotate_file_1.default({
    dirname: exports.LOG_DIR,
    filename: 'request-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    maxFiles: '7d',
    zippedArchive: false,
    level: 'info',
});
// Crash / Error Rotate Transport (Auto-removes files older than 7 days)
const crashRotateTransport = new winston_daily_rotate_file_1.default({
    dirname: exports.LOG_DIR,
    filename: 'crash-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    maxFiles: '7d',
    zippedArchive: false,
    level: 'error',
});
// Winston Request Logger
exports.requestWinstonLogger = winston_1.default.createLogger({
    level: 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }), jsonLineFormat),
    transports: [
        requestRotateTransport,
        // Console output for warnings and errors in dev/console
        new winston_1.default.transports.Console({
            level: 'warn',
            format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple()),
        }),
    ],
});
// Winston Crash Logger
exports.crashWinstonLogger = winston_1.default.createLogger({
    level: 'error',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }), jsonLineFormat),
    transports: [
        crashRotateTransport,
        new winston_1.default.transports.Console({
            format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple()),
        }),
    ],
});
/**
 * Clean up log files older than a given number of days (default: 7 days)
 */
const cleanupLogsOlderThanDays = (days = 7) => {
    const result = { deletedFiles: [], freedBytes: 0 };
    if (!fs_1.default.existsSync(exports.LOG_DIR))
        return result;
    const thresholdTime = Date.now() - days * 24 * 60 * 60 * 1000;
    const files = fs_1.default.readdirSync(exports.LOG_DIR);
    for (const file of files) {
        // Only check log and json files
        if (!file.endsWith('.log') && !file.endsWith('.json'))
            continue;
        // Don't delete last-crash.json unless it is also old
        const filePath = path_1.default.join(exports.LOG_DIR, file);
        try {
            const stats = fs_1.default.statSync(filePath);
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
                fs_1.default.unlinkSync(filePath);
                result.deletedFiles.push(file);
                result.freedBytes += stats.size;
            }
        }
        catch (err) {
            console.error(`Error deleting old log file ${file}:`, err);
        }
    }
    return result;
};
exports.cleanupLogsOlderThanDays = cleanupLogsOlderThanDays;
/**
 * Delete all logs in the log directory
 */
const clearAllLogs = () => {
    const result = { deletedFiles: [], freedBytes: 0 };
    if (!fs_1.default.existsSync(exports.LOG_DIR))
        return result;
    const files = fs_1.default.readdirSync(exports.LOG_DIR);
    for (const file of files) {
        const filePath = path_1.default.join(exports.LOG_DIR, file);
        try {
            const stats = fs_1.default.statSync(filePath);
            fs_1.default.unlinkSync(filePath);
            result.deletedFiles.push(file);
            result.freedBytes += stats.size;
        }
        catch (err) {
            console.error(`Error deleting log file ${file}:`, err);
        }
    }
    return result;
};
exports.clearAllLogs = clearAllLogs;
// 1. Proactively run cleanup on startup
(0, exports.cleanupLogsOlderThanDays)(7);
// 2. Schedule recurring daily background cleanup (runs every 24 hours)
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const dailyCleanupTimer = setInterval(() => {
    try {
        const res = (0, exports.cleanupLogsOlderThanDays)(7);
        if (res.deletedFiles.length > 0) {
            console.log(`[Auto-Cleanup] Removed ${res.deletedFiles.length} log file(s) older than 7 days (${(res.freedBytes / 1024).toFixed(1)} KB freed).`);
        }
    }
    catch (err) {
        console.error('Error during scheduled daily log cleanup:', err);
    }
}, CLEANUP_INTERVAL_MS);
// Allow Node.js process to exit gracefully if only this timer is active
dailyCleanupTimer.unref();
