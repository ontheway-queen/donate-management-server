"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class AdminAdministrationValidator {
    // ========================
    // ROLE VALIDATORS
    // ========================
    createRole = joi_1.default.object({
        name: joi_1.default.string().required().trim(),
        description: joi_1.default.string().optional().trim(),
        permissions: joi_1.default.array()
            .items(joi_1.default.object({
            module_id: joi_1.default.number().required(),
            sub_module_id: joi_1.default.number().optional(),
            read: joi_1.default.boolean().optional(),
            write: joi_1.default.boolean().optional(),
            update: joi_1.default.boolean().optional(),
            delete: joi_1.default.boolean().optional(),
        }))
            .min(1)
            .required(),
    });
    updateRole = joi_1.default.object({
        name: joi_1.default.string().optional().trim(),
        description: joi_1.default.string().optional().trim(),
        status: joi_1.default.boolean().optional(),
        permissions: joi_1.default.array()
            .items(joi_1.default.object({
            module_id: joi_1.default.number().optional(),
            sub_module_id: joi_1.default.number().optional(),
            read: joi_1.default.boolean().optional(),
            write: joi_1.default.boolean().optional(),
            update: joi_1.default.boolean().optional(),
            delete: joi_1.default.boolean().optional(),
        }))
            .optional(),
    });
    getRoles = joi_1.default.object({
        filter: joi_1.default.string().optional().trim().allow(''),
        status: joi_1.default.boolean().optional(),
        limit: joi_1.default.number().optional(),
        skip: joi_1.default.number().optional(),
    });
    // ========================
    // ADMIN VALIDATORS
    // ========================
    createAdmin = joi_1.default.object({
        name: joi_1.default.string().required().trim(),
        email: joi_1.default.string().email().required().trim().lowercase(),
        phone_number: joi_1.default.string().trim().min(11).max(22).required(),
        password: joi_1.default.string().min(8).required(),
        role_id: joi_1.default.number().required(),
        two_fa: joi_1.default.boolean().optional(),
    });
    updateAdmin = joi_1.default.object({
        name: joi_1.default.string().optional().trim(),
        email: joi_1.default.string().email().optional().trim().lowercase(),
        phone_number: joi_1.default.string().trim().min(11).max(22).optional(),
        role_id: joi_1.default.number().optional(),
        status: joi_1.default.boolean().optional(),
        two_fa: joi_1.default.boolean().optional(),
    });
    getAdmins = joi_1.default.object({
        filter: joi_1.default.string().optional().trim().allow(''),
        role_id: joi_1.default.number().optional(),
        status: joi_1.default.string().valid('true', 'false').optional(),
        limit: joi_1.default.string().optional(),
        skip: joi_1.default.string().optional(),
    });
}
exports.default = AdminAdministrationValidator;
