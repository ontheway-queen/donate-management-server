"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminAdministration_service_1 = __importDefault(require("../services/adminAdministration.service"));
const adminAdministration_validator_1 = __importDefault(require("../utils/validators/adminAdministration.validator"));
class AdminAdministrationController extends abstract_controller_1.default {
    service = new adminAdministration_service_1.default();
    validator = new adminAdministration_validator_1.default();
    constructor() {
        super();
    }
    // ========================
    // ROLE CONTROLLERS
    // ========================
    // Create Role
    createRole = this.asyncWrapper.wrap({ bodySchema: this.validator.createRole }, async (req, res) => {
        const { code, ...data } = await this.service.createRole(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Get All Roles
    getAllRoles = this.asyncWrapper.wrap({ querySchema: this.validator.getRoles }, async (req, res) => {
        const { code, ...data } = await this.service.getAllRoles(req);
        res.status(code).json(data);
    });
    // Get Single Role
    getSingleRole = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.getSingleRole(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Update Role
    updateRole = this.asyncWrapper.wrap({
        paramSchema: this.commonValidator.singleParamNumValidator(),
        bodySchema: this.validator.updateRole,
    }, async (req, res) => {
        const { code, ...data } = await this.service.updateRole(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Delete Role
    deleteRole = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.deleteRole(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // ========================
    // ADMIN CONTROLLERS
    // ========================
    // Create Admin
    createAdmin = this.asyncWrapper.wrap({ bodySchema: this.validator.createAdmin }, async (req, res) => {
        const { code, ...data } = await this.service.createAdmin(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Get All Admins
    getAllAdmins = this.asyncWrapper.wrap({ querySchema: this.validator.getAdmins }, async (req, res) => {
        const { code, ...data } = await this.service.getAllAdmins(req);
        res.status(code).json(data);
    });
    // Get Single Admin
    getSingleAdmin = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.getSingleAdmin(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Update Admin
    updateAdmin = this.asyncWrapper.wrap({
        paramSchema: this.commonValidator.singleParamNumValidator(),
        bodySchema: this.validator.updateAdmin,
    }, async (req, res) => {
        const { code, ...data } = await this.service.updateAdmin(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Delete Admin
    deleteAdmin = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.deleteAdmin(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
}
exports.default = AdminAdministrationController;
