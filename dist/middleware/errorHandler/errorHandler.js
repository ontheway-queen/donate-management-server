"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const manageFile_1 = __importDefault(require("../../utils/lib/manageFile"));
const winstonConfig_1 = require("../../utils/requestLogger/winstonConfig");
class ErrorHandler {
    manageFile;
    constructor() {
        this.manageFile = new manageFile_1.default();
    }
    // handleErrors
    handleErrors = async (err, req, res, _next) => {
        // Delete any uploaded temp files if request failed
        const files = req.upFiles || [];
        if (files.length) {
            await this.manageFile.deleteFromCloud(files);
        }
        const statusCode = err.status || 500;
        const requestId = req.id || res.getHeader('X-Request-Id') || null;
        // Attach complete error information to request so requestLogger captures full stack
        req.errorDetails = {
            name: err.name || 'CustomError',
            message: err.message || 'Internal Server Error',
            stack: err.stack || null,
            status: statusCode,
            level: err.level,
            metadata: err.metadata,
        };
        // If internal server error (500), log directly to crash/error log rotate
        if (statusCode >= 500) {
            try {
                winstonConfig_1.crashWinstonLogger.error({
                    message: `UNHANDLED 500 SERVER ERROR: ${err.message}`,
                    requestId,
                    apiRoute: req.originalUrl || req.url,
                    method: req.method,
                    error: {
                        name: err.name || 'Error',
                        message: err.message,
                        stack: err.stack,
                        metadata: err.metadata,
                    },
                });
            }
            catch (logErr) {
                console.error('Failed to log error to crashWinstonLogger:', logErr);
            }
        }
        res.status(statusCode).json({
            success: false,
            message: err.message,
            requestId,
        });
    };
}
exports.default = ErrorHandler;
