"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrashTracker = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const winstonConfig_1 = require("./winstonConfig");
const LAST_CRASH_FILE = path_1.default.join(winstonConfig_1.LOG_DIR, 'last-crash.json');
class CrashTracker {
    static instance;
    lastCall = null;
    inFlightRequests = new Map();
    initialized = false;
    constructor() {
        this.initProcessHandlers();
    }
    static getInstance() {
        if (!CrashTracker.instance) {
            CrashTracker.instance = new CrashTracker();
        }
        return CrashTracker.instance;
    }
    /**
     * Register a new incoming request
     */
    recordRequestStart(snapshot) {
        this.lastCall = snapshot;
        this.inFlightRequests.set(snapshot.id, snapshot);
    }
    /**
     * Update request snapshot with authenticated user information if detected later in pipeline
     */
    updateRequestUser(requestId, user) {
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
    recordRequestEnd(requestId) {
        this.inFlightRequests.delete(requestId);
    }
    /**
     * Handle server crash / fatal error
     */
    recordCrash(error, requestContext) {
        const errObj = {
            name: error?.name || 'Error',
            message: error?.message || String(error),
            stack: error?.stack || new Error().stack,
        };
        const inFlightArray = [];
        for (const req of this.inFlightRequests.values()) {
            const { startTimeHr, ...rest } = req;
            inFlightArray.push(rest);
        }
        const crashReport = {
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
            if (!fs_1.default.existsSync(winstonConfig_1.LOG_DIR)) {
                fs_1.default.mkdirSync(winstonConfig_1.LOG_DIR, { recursive: true });
            }
            fs_1.default.writeFileSync(LAST_CRASH_FILE, JSON.stringify(crashReport, null, 2), 'utf-8');
        }
        catch (fsErr) {
            console.error('Failed to write last-crash.json synchronously:', fsErr);
        }
        // Append to crash logger
        try {
            winstonConfig_1.crashWinstonLogger.error({
                message: `CRASH DETECTED: ${errObj.message}`,
                ...crashReport,
            });
        }
        catch (loggerErr) {
            console.error('Failed to log crash to winston:', loggerErr);
        }
        return crashReport;
    }
    /**
     * Retrieve the last crash report if one exists
     */
    getLastCrash() {
        try {
            if (fs_1.default.existsSync(LAST_CRASH_FILE)) {
                const raw = fs_1.default.readFileSync(LAST_CRASH_FILE, 'utf-8');
                return JSON.parse(raw);
            }
        }
        catch (err) {
            console.error('Error reading last-crash.json:', err);
        }
        return null;
    }
    /**
     * Clear the last crash record
     */
    clearLastCrash() {
        try {
            if (fs_1.default.existsSync(LAST_CRASH_FILE)) {
                fs_1.default.unlinkSync(LAST_CRASH_FILE);
            }
        }
        catch (err) {
            console.error('Error unlinking last-crash.json:', err);
        }
    }
    /**
     * Initialize global unhandled exception and rejection handlers
     */
    initProcessHandlers() {
        if (this.initialized)
            return;
        this.initialized = true;
        process.on('uncaughtException', (err) => {
            console.error('🔥 UNCAUGHT EXCEPTION DETECTED:', err);
            const report = this.recordCrash(err);
            console.error('Last recorded API call before crash:', JSON.stringify(report.lastCall, null, 2));
            setTimeout(() => {
                process.exit(1);
            }, 500);
        });
        process.on('unhandledRejection', (reason) => {
            console.error('🔥 UNHANDLED REJECTION DETECTED:', reason);
            const err = reason instanceof Error ? reason : new Error(String(reason));
            const report = this.recordCrash(err);
            console.error('Last recorded API call before crash:', JSON.stringify(report.lastCall, null, 2));
        });
    }
}
exports.CrashTracker = CrashTracker;
