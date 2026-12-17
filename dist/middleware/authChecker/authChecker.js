"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const statusCode_1 = __importDefault(require("../../utils/miscellaneous/statusCode"));
const responseMessage_1 = __importDefault(require("../../utils/miscellaneous/responseMessage"));
const lib_1 = __importDefault(require("../../utils/lib/lib"));
const config_1 = __importDefault(require("../../config/config"));
const commonModel_1 = __importDefault(require("../../models/commonModel/commonModel"));
const database_1 = require("../../app/database");
class AuthChecker {
    // admin auth checker
    adminAuthChecker = async (req, res, next) => {
        const { authorization } = req.headers;
        if (!authorization) {
            res
                .status(statusCode_1.default.HTTP_UNAUTHORIZED)
                .json({ success: false, message: responseMessage_1.default.HTTP_UNAUTHORIZED });
            return;
        }
        const authSplit = authorization.split(' ');
        if (authSplit.length !== 2) {
            res.status(statusCode_1.default.HTTP_UNAUTHORIZED).json({
                success: false,
                message: responseMessage_1.default.HTTP_UNAUTHORIZED,
            });
            return;
        }
        const verify = lib_1.default.verifyToken(authSplit[1], config_1.default.JWT_SECRET_ADMIN_ACCESS);
        if (!verify) {
            res
                .status(statusCode_1.default.HTTP_UNAUTHORIZED)
                .json({ success: false, message: responseMessage_1.default.HTTP_UNAUTHORIZED });
            return;
        }
        else {
            const { session_id } = verify;
            const commonModel = new commonModel_1.default(database_1.db);
            const checkAdmin = await commonModel.getSessionWithUserAdmin({
                session_id,
                is_revoked: false,
                expired: false,
            });
            if (checkAdmin) {
                if (!checkAdmin.status) {
                    res
                        .status(statusCode_1.default.HTTP_UNAUTHORIZED)
                        .json({ success: false, message: responseMessage_1.default.HTTP_UNAUTHORIZED });
                    return;
                }
                req.admin = {
                    is_main_user: checkAdmin.is_main_user,
                    name: checkAdmin.name,
                    photo: checkAdmin.photo,
                    user_email: checkAdmin.email,
                    user_id: checkAdmin.user_id,
                    role_id: checkAdmin.role_id,
                    status: checkAdmin.status,
                    username: checkAdmin.username,
                    phone_number: checkAdmin.phone_number,
                    session_id,
                    socket_id: checkAdmin.socket_id,
                    create_date: checkAdmin.created_at,
                };
                next();
            }
            else {
                res
                    .status(statusCode_1.default.HTTP_UNAUTHORIZED)
                    .json({ success: false, message: responseMessage_1.default.HTTP_UNAUTHORIZED });
            }
        }
    };
}
exports.default = AuthChecker;
