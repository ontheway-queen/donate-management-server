"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const statusCode_1 = __importDefault(require("../../utils/miscellaneous/statusCode"));
const customError_1 = __importDefault(require("../../utils/lib/customError"));
const manageFile_1 = __importDefault(require("../../utils/lib/manageFile"));
class Wrapper {
    manageFile = new manageFile_1.default();
    // CONTROLLER ASYNCWRAPPER
    wrap(schema, cb) {
        return async (req, res, next) => {
            try {
                const { params, query, body } = req;
                if (schema) {
                    if (schema.bodySchema) {
                        const validateBody = await schema.bodySchema.validateAsync(body);
                        req.body = validateBody;
                    }
                    if (schema.paramSchema) {
                        const validateParams = await schema.paramSchema.validateAsync(params);
                        req.params = validateParams;
                    }
                    if (schema.querySchema) {
                        const validateQuery = await schema.querySchema.validateAsync(query);
                        req.query = validateQuery;
                    }
                }
                await cb(req, res, next);
            }
            catch (err) {
                console.log({ err }, 'error from wrap');
                if (req.upFiles?.length) {
                    this.manageFile.deleteFromCloud(req.upFiles);
                }
                const requestId = req.id || res.getHeader('X-Request-Id') || null;
                if (err.isJoi) {
                    req.errorDetails = {
                        name: 'ValidationError',
                        message: err.message,
                        status: statusCode_1.default.HTTP_UNPROCESSABLE_ENTITY,
                    };
                    res.status(statusCode_1.default.HTTP_UNPROCESSABLE_ENTITY).json({
                        success: false,
                        message: err.message,
                        requestId,
                    });
                }
                else {
                    req.errorDetails = {
                        name: err.name || 'CustomError',
                        message: err.message,
                        stack: err.stack || null,
                        status: err.status || statusCode_1.default.HTTP_INTERNAL_SERVER_ERROR,
                        level: err.level,
                        metadata: err.metadata,
                    };
                    next(new customError_1.default(err.message, err.status, err.level, err.metadata));
                }
            }
        };
    }
}
exports.default = Wrapper;
