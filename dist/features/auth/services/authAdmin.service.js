"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
const lib_1 = __importDefault(require("../../../utils/lib/lib"));
const date_fns_1 = require("date-fns");
const uuid_1 = require("uuid");
const config_1 = __importDefault(require("../../../config/config"));
const commonEmailOTP_service_1 = __importDefault(require("../../../utils/common/commonEmailOTP.service"));
const projectConstants_1 = require("../../../utils/constants/projectConstants");
class AuthAdminService extends abstract_service_1.default {
    constructor() {
        super();
    }
    async login(req) {
        return this.db.transaction(async (trx) => {
            const { password, user_or_email } = req.body;
            const AdminModel = this.Model.userAdminModel(trx);
            const CommonModel = this.Model.CommonModel(trx);
            const checkUserAdmin = await AdminModel.checkUserAdmin({
                user_or_email,
            });
            if (!checkUserAdmin) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.WRONG_CREDENTIALS,
                };
            }
            const { password_hash, two_fa, status, email, id, username, name, role_id, photo, phone_number, is_main_user, } = checkUserAdmin;
            if (!status) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_BAD_REQUEST,
                    message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
                };
            }
            const isMatch = await lib_1.default.compareHashValue(password, password_hash);
            if (!isMatch) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.WRONG_CREDENTIALS,
                };
            }
            if (two_fa) {
                const data = await new commonEmailOTP_service_1.default(trx).sendEmailOtp({
                    email,
                    type: projectConstants_1.OTP_TYPES.verify_admin,
                });
                if (data.success) {
                    return {
                        success: true,
                        code: data.code,
                        message: data.message,
                        data: {
                            email,
                            two_fa,
                        },
                    };
                }
                else {
                    return data;
                }
            }
            const session_id = (0, uuid_1.v4)();
            const tokenData = {
                user_id: id,
                session_id,
                username,
                user_email: email,
                name,
                is_main_user,
                phone_number,
                photo,
                role_id,
                status,
                create_date: checkUserAdmin.create_date,
            };
            const role = await AdminModel.checkRole({ id: role_id });
            const accessToken = lib_1.default.createToken(tokenData, config_1.default.JWT_SECRET_ADMIN_ACCESS, projectConstants_1.ACCESS_TOKEN_EXPIRE_TIME);
            const refreshToken = lib_1.default.createToken({ sid: session_id }, config_1.default.JWT_SECRET_ADMIN_REFRESH, projectConstants_1.REFRESH_TOKEN_EXPIRE_TIME);
            const refreshTokenHash = await lib_1.default.hashValue(refreshToken);
            const futureDate = (0, date_fns_1.addDays)(new Date(), 7);
            const pgTimestamp = (0, date_fns_1.format)(futureDate, 'yyyy-MM-dd HH:mm:ss');
            await CommonModel.insertAuthSessions({
                id: session_id,
                expires_at: pgTimestamp,
                refresh_token_hash: refreshTokenHash,
                user_id: id,
                user_type: 'Admin',
                user_agent: req.headers['user-agent'],
                ip_address: req.ip,
            });
            return {
                success: true,
                code: this.StatusCode.HTTP_OK,
                message: this.ResMsg.LOGIN_SUCCESSFUL,
                refreshToken,
                data: {
                    two_fa,
                    status,
                    email,
                    id,
                    username,
                    name,
                    photo,
                    phone_number,
                    is_main_user,
                    role,
                },
                token: accessToken,
            };
        });
    }
    async login2FA(req) {
        return await this.db.transaction(async (trx) => {
            const { user_or_email, otp } = req.body;
            const AdminModel = this.Model.userAdminModel(trx);
            const CommonModel = this.Model.CommonModel(trx);
            const checkUserAdmin = await AdminModel.checkUserAdmin({
                user_or_email,
            });
            if (!checkUserAdmin) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.WRONG_CREDENTIALS,
                };
            }
            const { status, two_fa, id, username, name, role_id, photo, phone_number, is_main_user, email, create_date, } = checkUserAdmin;
            if (!status) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_BAD_REQUEST,
                    message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
                };
            }
            const data = await new commonEmailOTP_service_1.default(trx).matchEmailOtpService({
                email,
                otp,
                type: projectConstants_1.OTP_TYPES.verify_admin,
            });
            if (!data.success) {
                return data;
            }
            const session_id = (0, uuid_1.v4)();
            const tokenData = {
                user_id: id,
                session_id,
                username,
                user_email: email,
                name,
                is_main_user,
                phone_number,
                photo,
                role_id,
                status,
                create_date,
            };
            const role = await AdminModel.checkRole({ id: role_id });
            const accessToken = lib_1.default.createToken(tokenData, config_1.default.JWT_SECRET_ADMIN_ACCESS, projectConstants_1.ACCESS_TOKEN_EXPIRE_TIME);
            const refreshToken = lib_1.default.createToken({ sid: session_id }, config_1.default.JWT_SECRET_ADMIN_REFRESH, projectConstants_1.REFRESH_TOKEN_EXPIRE_TIME);
            const refreshTokenHash = await lib_1.default.hashValue(refreshToken);
            const futureDate = (0, date_fns_1.addDays)(new Date(), 7);
            const pgTimestamp = (0, date_fns_1.format)(futureDate, 'yyyy-MM-dd HH:mm:ss');
            await CommonModel.insertAuthSessions({
                id: session_id,
                expires_at: pgTimestamp,
                refresh_token_hash: refreshTokenHash,
                user_id: id,
                user_type: 'Admin',
                user_agent: req.headers['user-agent'],
                ip_address: req.ip,
            });
            return {
                success: true,
                code: this.StatusCode.HTTP_OK,
                message: this.ResMsg.LOGIN_SUCCESSFUL,
                refreshToken,
                data: {
                    two_fa,
                    status,
                    email,
                    id,
                    username,
                    name,
                    photo,
                    phone_number,
                    is_main_user,
                    role,
                },
                token: accessToken,
            };
        });
    }
    async resetPassword(req) {
        return this.db.transaction(async (trx) => {
            const { password, token } = req.body;
            const data = lib_1.default.verifyToken(token, config_1.default.JWT_SECRET_ADMIN + projectConstants_1.OTP_TYPES.reset_admin);
            if (!data) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            const { email, type } = data;
            if (type !== projectConstants_1.OTP_TYPES.reset_admin) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_FORBIDDEN,
                    message: this.ResMsg.HTTP_FORBIDDEN,
                };
            }
            const AdminModel = this.Model.userAdminModel(trx);
            const CommonModel = this.Model.CommonModel(trx);
            const password_hash = await lib_1.default.hashValue(password);
            const checkAdmin = await AdminModel.checkUserAdmin({ email });
            if (!checkAdmin) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            if (!checkAdmin.status) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            await AdminModel.updateUserAdmin({ password_hash }, { id: checkAdmin.id });
            await CommonModel.updateAuthSessions({ is_revoked: true }, { user_type: 'Admin', user_id: checkAdmin.id });
            return {
                success: true,
                code: this.StatusCode.HTTP_OK,
                message: this.ResMsg.PASSWORD_CHANGED,
            };
        });
    }
    async refreshToken(req) {
        return this.db.transaction(async (trx) => {
            const token = req.cookies[projectConstants_1.ADMIN_COOKIE_NAME];
            if (!token) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            const payload = lib_1.default.verifyToken(token, config_1.default.JWT_SECRET_ADMIN_REFRESH);
            if (!payload || !payload.sid) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            const CommonModel = this.Model.CommonModel(trx);
            const AdminModel = this.Model.userAdminModel(trx);
            const session = await CommonModel.getAuthSessions({
                user_type: 'Admin',
                id: payload.sid,
                is_revoked: false,
                expired: false,
            });
            if (!session.length) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            const { user_id, refresh_token_hash } = session[0];
            const validity = await lib_1.default.compareHashValue(token, refresh_token_hash);
            if (!validity) {
                await CommonModel.updateAuthSessions({ is_revoked: true }, { user_type: 'Admin', id: payload.sid });
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.HTTP_UNAUTHORIZED,
                };
            }
            const checkUserAdmin = await AdminModel.checkUserAdmin({
                id: user_id,
            });
            if (!checkUserAdmin) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.WRONG_CREDENTIALS,
                };
            }
            const { two_fa, status, email, id, username, name, role_id, photo, phone_number, is_main_user, create_date, } = checkUserAdmin;
            if (!status) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_BAD_REQUEST,
                    message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
                };
            }
            const tokenData = {
                user_id: id,
                session_id: payload.sid,
                username,
                user_email: email,
                name,
                is_main_user,
                phone_number,
                photo,
                role_id,
                status,
                create_date,
            };
            const role = await AdminModel.checkRole({ id: role_id });
            const accessToken = lib_1.default.createToken(tokenData, config_1.default.JWT_SECRET_ADMIN_ACCESS, projectConstants_1.ACCESS_TOKEN_EXPIRE_TIME);
            const refreshToken = lib_1.default.createToken({ sid: payload.sid }, config_1.default.JWT_SECRET_ADMIN_REFRESH, projectConstants_1.REFRESH_TOKEN_EXPIRE_TIME);
            const refreshTokenHash = await lib_1.default.hashValue(refreshToken);
            const futureDate = (0, date_fns_1.addDays)(new Date(), 7);
            const pgTimestamp = (0, date_fns_1.format)(futureDate, 'yyyy-MM-dd HH:mm:ss');
            await CommonModel.updateAuthSessions({ expires_at: pgTimestamp, refresh_token_hash: refreshTokenHash }, { id: payload.sid, user_type: 'Admin' });
            return {
                success: true,
                code: this.StatusCode.HTTP_OK,
                message: this.ResMsg.LOGIN_SUCCESSFUL,
                refreshToken,
                data: {
                    two_fa,
                    status,
                    email,
                    id,
                    username,
                    name,
                    photo,
                    phone_number,
                    is_main_user,
                    role,
                },
                token: accessToken,
            };
        });
    }
}
exports.default = AuthAdminService;
