"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
const lib_1 = __importDefault(require("../../../utils/lib/lib"));
const config_1 = __importDefault(require("../../../config/config"));
const projectConstants_1 = require("../../../utils/constants/projectConstants");
class AdminProfileService extends abstract_service_1.default {
    constructor() {
        super();
    }
    //get profile
    async getProfile(req) {
        const { user_id } = req.admin;
        const model = this.Model.userAdminModel();
        const profile = await model.getSingleAdmin({ id: user_id });
        if (!profile) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: this.ResMsg.HTTP_NOT_FOUND,
            };
        }
        const { role_id, two_fa, status, email, id, username, name, photo, phone_number, is_main_user, } = profile;
        const role = await model.checkRole({ id: role_id });
        if (!role) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Role not found.!',
            };
        }
        const permissions = await model.getAllPermissionsOfSingleRole(role_id);
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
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
                role: { ...role, permissions },
            },
        };
    }
    //get sessions
    async getSessions(req) {
        const { user_id } = req.admin;
        const model = this.Model.CommonModel();
        const sessions = await model.getAuthSessions({
            user_type: 'Admin',
            user_id,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            data: sessions,
        };
    }
    //delete all sessions
    async deleteAllSession(req) {
        const { user_id, session_id } = req.admin;
        const model = this.Model.CommonModel();
        await model.deleteAuthSessions({
            user_type: 'Admin',
            not_id: session_id,
            user_id,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_SUCCESSFUL,
            message: this.ResMsg.HTTP_SUCCESSFUL,
        };
    }
    //delete sessions
    async deleteSingleSession(req) {
        const { user_id } = req.admin;
        const id = req.params.id;
        const model = this.Model.CommonModel();
        await model.deleteAuthSessions({ user_type: 'Admin', id, user_id });
        return {
            success: true,
            code: this.StatusCode.HTTP_SUCCESSFUL,
            message: this.ResMsg.HTTP_SUCCESSFUL,
        };
    }
    //edit profile
    async editProfile(req) {
        return this.db.transaction(async (trx) => {
            const { user_id } = req.admin;
            const files = req.files || [];
            const body = req.body;
            if (files?.length) {
                body[files[0].fieldname] = files[0].filename;
            }
            const model = this.Model.userAdminModel(trx);
            const check = await model.getSingleAdmin({ id: user_id });
            if (!check) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_NOT_FOUND,
                    message: this.ResMsg.HTTP_NOT_FOUND,
                };
            }
            const update_profile = await model.updateUserAdmin(body, { id: user_id });
            if (update_profile) {
                if (body.photo && check.photo) {
                    await this.manageFile.deleteFromCloud([check.photo]);
                }
                return {
                    success: true,
                    code: this.StatusCode.HTTP_OK,
                    message: this.ResMsg.HTTP_OK,
                };
            }
            else {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_INTERNAL_SERVER_ERROR,
                    message: this.ResMsg.HTTP_INTERNAL_SERVER_ERROR,
                };
            }
        });
    }
    //change password
    async changePassword(req) {
        const { user_id } = req.admin;
        const { old_password, new_password } = req.body;
        const model = this.Model.userAdminModel();
        const admin_details = await model.getSingleAdmin({ id: user_id });
        if (!admin_details) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: this.ResMsg.HTTP_NOT_FOUND,
            };
        }
        const verify_password = await lib_1.default.compareHashValue(old_password, admin_details.password_hash);
        if (!verify_password) {
            return {
                success: false,
                code: this.StatusCode.HTTP_BAD_REQUEST,
                message: this.ResMsg.WRONG_CREDENTIALS,
            };
        }
        const hashed_password = await lib_1.default.hashValue(new_password);
        const password_changed = await model.updateUserAdmin({ password_hash: hashed_password }, { id: user_id });
        if (password_changed) {
            return {
                success: true,
                code: this.StatusCode.HTTP_OK,
                message: this.ResMsg.PASSWORD_CHANGED,
            };
        }
        else {
            return {
                success: false,
                code: this.StatusCode.HTTP_INTERNAL_SERVER_ERROR,
                message: this.ResMsg.HTTP_INTERNAL_SERVER_ERROR,
            };
        }
    }
    async logout(req) {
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
            await CommonModel.updateAuthSessions({ is_revoked: true }, { user_type: 'Admin', id: payload.sid });
            return {
                success: true,
                code: this.StatusCode.HTTP_SUCCESSFUL,
                message: 'You are successfully logged out.',
            };
        });
    }
}
exports.default = AdminProfileService;
