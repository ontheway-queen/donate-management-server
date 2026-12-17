"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class AdminPermissionValidator {
    /* ===================== MODULE VALIDATORS ===================== */
    createModule = joi_1.default.object({
        name: joi_1.default.string().required().trim(),
        key: joi_1.default.string().required().trim().lowercase(),
        icon: joi_1.default.string().allow(null, '').optional(),
        route_path: joi_1.default.string().allow(null, '').optional(),
        sort_order: joi_1.default.number().integer().optional(),
        is_standalone: joi_1.default.boolean().optional(),
        status: joi_1.default.boolean().optional(),
    });
    updateModule = joi_1.default.object({
        name: joi_1.default.string().optional().trim(),
        key: joi_1.default.string().optional().trim().lowercase(),
        icon: joi_1.default.string().allow(null, '').optional(),
        route_path: joi_1.default.string().allow(null, '').optional(),
        sort_order: joi_1.default.number().integer().optional(),
        is_standalone: joi_1.default.boolean().optional(),
        status: joi_1.default.boolean().optional(),
    });
    getModules = joi_1.default.object({
        filter: joi_1.default.string().optional().trim(),
        status: joi_1.default.boolean().optional(),
        is_standalone: joi_1.default.boolean().optional(),
        with_sub_modules: joi_1.default.boolean().optional(),
        limit: joi_1.default.number().integer().optional(),
        skip: joi_1.default.number().integer().optional(),
    });
    /* ===================== SUB-MODULE VALIDATORS ===================== */
    createSubModule = joi_1.default.object({
        module_id: joi_1.default.number().required(),
        name: joi_1.default.string().required().trim(),
        key: joi_1.default.string().required().trim().lowercase(),
        icon: joi_1.default.string().allow(null, '').optional(),
        route_path: joi_1.default.string().allow(null, '').optional(),
        sort_order: joi_1.default.number().integer().optional(),
        status: joi_1.default.boolean().optional(),
    });
    updateSubModule = joi_1.default.object({
        module_id: joi_1.default.number().optional(),
        name: joi_1.default.string().optional().trim(),
        key: joi_1.default.string().optional().trim().lowercase(),
        icon: joi_1.default.string().allow(null, '').optional(),
        route_path: joi_1.default.string().allow(null, '').optional(),
        sort_order: joi_1.default.number().integer().optional(),
        status: joi_1.default.boolean().optional(),
    });
    getSubModules = joi_1.default.object({
        module_id: joi_1.default.number().optional(),
        filter: joi_1.default.string().optional().trim(),
        status: joi_1.default.boolean().optional(),
        limit: joi_1.default.number().integer().optional(),
        skip: joi_1.default.number().integer().optional(),
    });
}
exports.default = AdminPermissionValidator;
