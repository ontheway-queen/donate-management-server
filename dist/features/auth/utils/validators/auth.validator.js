"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class AuthValidator {
    // common login input validator
    loginValidator = joi_1.default.object({
        user_or_email: joi_1.default.string().required().lowercase().trim(),
        password: joi_1.default.string().min(8).max(100).trim().required().messages({
            'string.base': 'Enter valid password',
            'string.min': 'Enter valid password minimum length 8',
            'any.required': 'password is required',
        }),
    });
    login2FAValidator = joi_1.default.object({
        user_or_email: joi_1.default.string().required().lowercase().trim(),
        otp: joi_1.default.string().length(6).trim().required(),
    });
    //login with google validator
    loginWithGoogleValidator = joi_1.default.object({
        accessToken: joi_1.default.string().required(),
        image: joi_1.default.string().optional(),
        name: joi_1.default.string().min(1).max(255).required().trim(),
        email: joi_1.default.string().email().lowercase().trim().min(1).max(255).required(),
    });
    // reset password validator
    resetPasswordValidator = joi_1.default.object({
        token: joi_1.default.string().required(),
        password: joi_1.default.string().min(8).max(100).required().trim(),
    });
}
exports.default = AuthValidator;
