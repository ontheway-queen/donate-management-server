"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const publicEmailOTP_service_1 = __importDefault(require("../services/publicEmailOTP.service"));
const publicEmailOTP_validator_1 = __importDefault(require("../utils/validators/publicEmailOTP.validator"));
class PublicEmailOTPController extends abstract_controller_1.default {
    service = new publicEmailOTP_service_1.default();
    validator = new publicEmailOTP_validator_1.default();
    constructor() {
        super();
    }
    sendEmailOTP = this.asyncWrapper.wrap({ bodySchema: this.validator.sendOtpInputValidator }, async (req, res) => {
        const body = req.body;
        const { code, ...rest } = await this.service.sendEmailOtp(body);
        res.status(code).json(rest);
    });
    matchEmailOTP = this.asyncWrapper.wrap({ bodySchema: this.validator.matchEmailOtpInputValidator }, async (req, res) => {
        const body = req.body;
        const { code, ...rest } = await this.service.matchEmailOtpService(body);
        res.status(code).json(rest);
    });
}
exports.default = PublicEmailOTPController;
