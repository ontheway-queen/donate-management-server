"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const authAdmin_service_1 = __importDefault(require("../services/authAdmin.service"));
const auth_validator_1 = __importDefault(require("../utils/validators/auth.validator"));
const config_1 = __importDefault(require("../../../config/config"));
const projectConstants_1 = require("../../../utils/constants/projectConstants");
class AuthAdminController extends abstract_controller_1.default {
    service = new authAdmin_service_1.default();
    validator = new auth_validator_1.default();
    constructor() {
        super();
    }
    login = this.asyncWrapper.wrap({ bodySchema: this.validator.loginValidator }, async (req, res) => {
        const { code, refreshToken, ...data } = await this.service.login(req);
        if (refreshToken) {
            res
                .cookie(projectConstants_1.ADMIN_COOKIE_NAME, refreshToken, {
                httpOnly: true,
                secure: config_1.default.NODE_ENV === 'PROD' ? true : false,
                sameSite: config_1.default.NODE_ENV === 'PROD' ? 'none' : 'strict',
                path: '/',
                maxAge: projectConstants_1.MAX_AGE_7D,
            })
                .status(code)
                .json(data);
        }
        else {
            res.status(code).json(data);
        }
    });
    login2FA = this.asyncWrapper.wrap({ bodySchema: this.validator.login2FAValidator }, async (req, res) => {
        const { code, refreshToken, ...data } = await this.service.login2FA(req);
        if (refreshToken) {
            res
                .cookie(projectConstants_1.ADMIN_COOKIE_NAME, refreshToken, {
                httpOnly: true,
                secure: config_1.default.NODE_ENV === 'PROD' ? true : false,
                sameSite: config_1.default.NODE_ENV === 'PROD' ? 'none' : 'strict',
                path: '/',
                maxAge: projectConstants_1.MAX_AGE_7D,
            })
                .status(code)
                .json(data);
        }
        else {
            res.status(code).json(data);
        }
    });
    resetPassword = this.asyncWrapper.wrap({ bodySchema: this.validator.resetPasswordValidator }, async (req, res) => {
        const { code, ...data } = await this.service.resetPassword(req);
        res.status(code).json(data);
    });
    refreshToken = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, refreshToken, ...data } = await this.service.refreshToken(req);
        if (refreshToken) {
            res
                .cookie(projectConstants_1.ADMIN_COOKIE_NAME, refreshToken, {
                httpOnly: true,
                secure: config_1.default.NODE_ENV === 'PROD' ? true : false,
                sameSite: config_1.default.NODE_ENV === 'PROD' ? 'none' : 'strict',
                path: '/',
                maxAge: projectConstants_1.MAX_AGE_7D,
            })
                .status(code)
                .json(data);
        }
        else {
            res.status(code).json(data);
        }
    });
}
exports.default = AuthAdminController;
