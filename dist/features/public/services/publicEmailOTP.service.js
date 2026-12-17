"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
const projectConstants_1 = require("../../../utils/constants/projectConstants");
const lib_1 = __importDefault(require("../../../utils/lib/lib"));
const config_1 = __importDefault(require("../../../config/config"));
const emailSendLib_1 = __importDefault(require("../../../utils/lib/emailSendLib"));
const sendEmailOtpTemplate_1 = require("../../../utils/templates/sendEmailOtpTemplate");
class PublicEmailOTPService extends abstract_service_1.default {
    DBCon;
    constructor(DBCon) {
        super();
        this.DBCon = DBCon || this.db;
    }
    // send email otp service
    async sendEmailOtp(payload) {
        return await this.DBCon.transaction(async (trx) => {
            const { email, type } = payload;
            let OTP_FOR = '';
            switch (type) {
                case projectConstants_1.OTP_TYPES.reset_admin:
                    const userAdminModel = this.Model.userAdminModel(trx);
                    const check = await userAdminModel.checkUserAdmin({ email });
                    if (!check?.status) {
                        return {
                            success: false,
                            code: this.StatusCode.HTTP_NOT_FOUND,
                            message: 'No user has been found with this email',
                        };
                    }
                    OTP_FOR = 'reset password.';
                    break;
                case projectConstants_1.OTP_TYPES.verify_admin:
                    OTP_FOR = 'admin login.';
                    break;
                default:
                    break;
            }
            const commonModel = this.Model.CommonModel(trx);
            const checkOtp = await commonModel.getOTP({
                email: email,
                type: type,
            });
            if (checkOtp.length) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_GONE,
                    message: this.ResMsg.THREE_TIMES_EXPIRED,
                };
            }
            const otp = lib_1.default.generateOTP(6);
            const hashed_otp = await lib_1.default.hashValue(otp);
            try {
                const [send_email] = await Promise.all([
                    email
                        ? emailSendLib_1.default.sendEmail({
                            email,
                            emailSub: projectConstants_1.OTP_EMAIL_SUBJECT,
                            emailBody: (0, sendEmailOtpTemplate_1.sendEmailOtpTemplate)({ otp, otpFor: OTP_FOR }),
                        })
                        : undefined,
                ]);
                if (send_email) {
                    await commonModel.insertOTP({
                        hashed_otp: hashed_otp,
                        email: email,
                        type: type,
                    });
                    return {
                        success: true,
                        code: this.StatusCode.HTTP_OK,
                        message: this.ResMsg.OTP_SENT,
                        data: {
                            email,
                        },
                    };
                }
                else {
                    return {
                        success: false,
                        code: this.StatusCode.HTTP_INTERNAL_SERVER_ERROR,
                        message: this.ResMsg.OTP_NOT_SENT,
                    };
                }
            }
            catch (error) {
                console.error('Error sending email or SMS:', error);
                return {
                    success: false,
                    code: this.StatusCode.HTTP_INTERNAL_SERVER_ERROR,
                    message: this.ResMsg.OTP_NOT_SENT,
                };
            }
        });
    }
    //match email otp service
    async matchEmailOtpService(payload) {
        return this.DBCon.transaction(async (trx) => {
            const { email, otp, type } = payload;
            const commonModel = this.Model.CommonModel(trx);
            const checkOtp = await commonModel.getOTP({
                email,
                type,
            });
            if (!checkOtp.length) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_FORBIDDEN,
                    message: this.ResMsg.OTP_EXPIRED,
                };
            }
            const { id: email_otp_id, otp: hashed_otp, tried } = checkOtp[0];
            if (tried > 3) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_GONE,
                    message: this.ResMsg.TOO_MUCH_ATTEMPT,
                };
            }
            const otpValidation = await lib_1.default.compareHashValue(otp.toString(), hashed_otp);
            if (otpValidation) {
                await commonModel.updateOTP({
                    tried: tried + 1,
                    matched: 1,
                }, { id: email_otp_id });
                //--change it for member
                let secret = config_1.default.JWT_SECRET_ADMIN;
                let tokenValidity = '3m';
                switch (type) {
                    case projectConstants_1.OTP_TYPES.reset_admin:
                        secret = config_1.default.JWT_SECRET_ADMIN;
                        break;
                    case projectConstants_1.OTP_TYPES.verify_admin:
                        secret = config_1.default.JWT_SECRET_ADMIN;
                        break;
                    default:
                        break;
                }
                const token = lib_1.default.createToken({
                    email: email,
                    type: type,
                }, secret + type, tokenValidity);
                return {
                    success: true,
                    code: this.StatusCode.HTTP_ACCEPTED,
                    message: this.ResMsg.OTP_MATCHED,
                    token,
                };
            }
            else {
                await commonModel.updateOTP({
                    tried: tried + 1,
                }, { id: email_otp_id });
                return {
                    success: false,
                    code: this.StatusCode.HTTP_UNAUTHORIZED,
                    message: this.ResMsg.OTP_INVALID,
                };
            }
        });
    }
}
exports.default = PublicEmailOTPService;
