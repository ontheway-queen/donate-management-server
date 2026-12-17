"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminProfile_service_1 = __importDefault(require("../services/adminProfile.service"));
const adminProfile_validator_1 = __importDefault(require("../utils/validators/adminProfile.validator"));
const config_1 = __importDefault(require("../../../config/config"));
const projectConstants_1 = require("../../../utils/constants/projectConstants");
class AdminProfileController extends abstract_controller_1.default {
    profileService = new adminProfile_service_1.default();
    profileValidator = new adminProfile_validator_1.default();
    constructor() {
        super();
    }
    //get profile
    getProfile = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.profileService.getProfile(req);
        res.status(code).json(data);
    });
    //get sessions
    getSessions = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.profileService.getSessions(req);
        res.status(code).json(data);
    });
    //edit profile
    editProfile = this.asyncWrapper.wrap({ bodySchema: this.profileValidator.editProfile }, async (req, res) => {
        const { code, ...data } = await this.profileService.editProfile(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    //change password
    changePassword = this.asyncWrapper.wrap({ bodySchema: this.commonValidator.changePassInputValidation }, async (req, res) => {
        const { code, ...data } = await this.profileService.changePassword(req);
        res.status(code).json(data);
    });
    logout = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.profileService.logout(req);
        res.clearCookie(projectConstants_1.ADMIN_COOKIE_NAME, {
            path: '/',
            httpOnly: true,
            secure: config_1.default.NODE_ENV === 'PROD' ? true : false,
            sameSite: config_1.default.NODE_ENV === 'PROD' ? 'none' : 'strict',
        });
        res.status(code).json(data);
    });
    deleteAllSession = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.profileService.deleteAllSession(req);
        res.status(code).json(data);
    });
    deleteSingleSession = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamStringValidator() }, async (req, res) => {
        const { code, ...data } = await this.profileService.deleteSingleSession(req);
        res.status(code).json(data);
    });
}
exports.default = AdminProfileController;
