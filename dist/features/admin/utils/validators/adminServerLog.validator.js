"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class AdminServerLogValidator {
    getLogs = joi_1.default.object({
        skip: joi_1.default.number().optional(),
        limit: joi_1.default.number().optional(),
        date: joi_1.default.date().raw().optional(),
        from_date: joi_1.default.date().raw().optional(),
        to_date: joi_1.default.date().raw().optional(),
        method: joi_1.default.string().optional(),
        status: joi_1.default.string().optional(),
        user_type: joi_1.default.string().optional(),
        search: joi_1.default.string().optional().allow('', null),
        route: joi_1.default.string().optional().allow('', null),
        min_latency: joi_1.default.number().optional(),
        max_latency: joi_1.default.number().optional(),
        sort: joi_1.default.string().optional(),
        sort_by: joi_1.default.string().valid('timestamp', 'latency', 'status').optional(),
        sort_order: joi_1.default.string().valid('desc', 'asc').optional(),
    });
}
exports.default = AdminServerLogValidator;
