"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ADMIN_COOKIE_NAME = exports.REFRESH_TOKEN_EXPIRE_TIME = exports.ACCESS_TOKEN_EXPIRE_TIME = exports.USER_TYPE = exports.SOCKET_ADMIN = exports.ERROR_LEVEL_CRITICAL = exports.ERROR_LEVEL_ERROR = exports.ERROR_LEVEL_WARNING = exports.ERROR_LEVEL_INFO = exports.ERROR_LEVEL_DEBUG = exports.OTP_DEFAULT_EXPIRY = exports.DATA_LIMIT = exports.OTP_EMAIL_SUBJECT = exports.PROJECT_URL_ADMIN = exports.PROJECT_ADDRESS = exports.PROJECT_NUMBER = exports.PROJECT_EMAIL = exports.PROJECT_ICON = exports.PROJECT_LOGO = exports.PROJECT_NAME = exports.MAX_AGE_7D = exports.IS_LIVE = exports.OTP_TYPES = void 0;
const config_1 = __importDefault(require("../../config/config"));
// OTP types constants
exports.OTP_TYPES = {
    reset_admin: 'reset_admin',
    verify_admin: 'verify_admin',
};
// Environment
exports.IS_LIVE = config_1.default.NODE_ENV === 'DEV' ? false : true;
// Max Age
exports.MAX_AGE_7D = 7 * 24 * 60 * 60 * 1000;
//Project Info
exports.PROJECT_NAME = '';
exports.PROJECT_LOGO = '';
exports.PROJECT_ICON = '';
exports.PROJECT_EMAIL = '';
exports.PROJECT_NUMBER = '';
exports.PROJECT_ADDRESS = '';
exports.PROJECT_URL_ADMIN = '';
exports.OTP_EMAIL_SUBJECT = 'Your One Time Password For Verification';
// Default data get limit
exports.DATA_LIMIT = 100;
exports.OTP_DEFAULT_EXPIRY = 3;
//error logs level
exports.ERROR_LEVEL_DEBUG = 'DEBUG';
exports.ERROR_LEVEL_INFO = 'INFO';
exports.ERROR_LEVEL_WARNING = 'WARNING';
exports.ERROR_LEVEL_ERROR = 'ERROR';
exports.ERROR_LEVEL_CRITICAL = 'CRITICAL';
// SOCKET PANEL TYPE
exports.SOCKET_ADMIN = 'Admin';
// User Type
exports.USER_TYPE = {
    ADMIN: 'Admin',
};
// Token Expiry Time
exports.ACCESS_TOKEN_EXPIRE_TIME = exports.IS_LIVE ? '15m' : '3d';
exports.REFRESH_TOKEN_EXPIRE_TIME = '7d';
// cookie name
exports.ADMIN_COOKIE_NAME = 'c_8f2a91';
