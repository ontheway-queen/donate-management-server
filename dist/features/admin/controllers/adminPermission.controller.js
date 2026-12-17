"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminPermission_service_1 = __importDefault(require("../services/adminPermission.service"));
const adminPermission_validator_1 = __importDefault(require("../utils/validators/adminPermission.validator"));
class AdminPermissionController extends abstract_controller_1.default {
    service = new adminPermission_service_1.default();
    validator = new adminPermission_validator_1.default();
    constructor() {
        super();
    }
    /* ===================== MODULES ===================== */
    // Create Module
    createModule = this.asyncWrapper.wrap({ bodySchema: this.validator.createModule }, async (req, res) => {
        const { code, ...data } = await this.service.createModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Get All Modules
    getAllModules = this.asyncWrapper.wrap({ querySchema: this.validator.getModules }, async (req, res) => {
        const { code, ...data } = await this.service.getAllModules(req);
        res.status(code).json(data);
    });
    // Get Single Module
    getSingleModule = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.getSingleModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Update Module
    updateModule = this.asyncWrapper.wrap({
        paramSchema: this.commonValidator.singleParamNumValidator(),
        bodySchema: this.validator.updateModule,
    }, async (req, res) => {
        const { code, ...data } = await this.service.updateModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Delete Module
    deleteModule = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.deleteModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    /* ===================== SUB-MODULES ===================== */
    // Create Sub-Module
    createSubModule = this.asyncWrapper.wrap({ bodySchema: this.validator.createSubModule }, async (req, res) => {
        const { code, ...data } = await this.service.createSubModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Get All Sub-Modules
    getAllSubModules = this.asyncWrapper.wrap({ querySchema: this.validator.getSubModules }, async (req, res) => {
        const { code, ...data } = await this.service.getAllSubModules(req);
        res.status(code).json(data);
    });
    // Get Single Sub-Module
    getSingleSubModule = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.getSingleSubModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Update Sub-Module
    updateSubModule = this.asyncWrapper.wrap({
        paramSchema: this.commonValidator.singleParamNumValidator(),
        bodySchema: this.validator.updateSubModule,
    }, async (req, res) => {
        const { code, ...data } = await this.service.updateSubModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
    // Delete Sub-Module
    deleteSubModule = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.deleteSubModule(req);
        if (data.success) {
            res.status(code).json(data);
        }
        else {
            this.error(data.message, code);
        }
    });
}
exports.default = AdminPermissionController;
