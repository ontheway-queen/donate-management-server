"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminAuditTrail_service_1 = __importDefault(require("../services/adminAuditTrail.service"));
const adminAuditTrail_validator_1 = __importDefault(require("../utils/validators/adminAuditTrail.validator"));
class AdminAuditTrailController extends abstract_controller_1.default {
    service = new adminAuditTrail_service_1.default();
    validator = new adminAuditTrail_validator_1.default();
    constructor() {
        super();
    }
    // Get All Audit Trails with Filters
    getAllAudits = this.asyncWrapper.wrap({ querySchema: this.validator.getAudits }, async (req, res) => {
        const { code, ...data } = await this.service.getAllAudits(req);
        res.status(code).json(data);
    });
}
exports.default = AdminAuditTrailController;
