"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class AdminAuditTrailValidator {
    getAudits = joi_1.default.object({
        source: joi_1.default.string().valid('Admin').optional(),
        type: joi_1.default.string().valid('CREATE', 'UPDATE', 'DELETE', 'GET').optional(),
        created_by: joi_1.default.number().integer().optional(),
        from_date: joi_1.default.date().iso().optional(),
        to_date: joi_1.default.date().iso().optional(),
        filter: joi_1.default.string().trim().optional().allow(''),
        limit: joi_1.default.number().integer().optional(),
        skip: joi_1.default.number().integer().optional(),
    });
}
exports.default = AdminAuditTrailValidator;
