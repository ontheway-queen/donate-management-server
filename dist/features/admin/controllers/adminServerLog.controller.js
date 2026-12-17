"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminServerLog_service_1 = __importDefault(require("../services/adminServerLog.service"));
const adminServerLog_validator_1 = __importDefault(require("../utils/validators/adminServerLog.validator"));
class AdminServerLogController extends abstract_controller_1.default {
    service = new adminServerLog_service_1.default();
    validator = new adminServerLog_validator_1.default();
    constructor() {
        super();
    }
    // 1. Dashboard Analytics API: GET /administration/server-logs/dashboard
    getDashboard = this.asyncWrapper.wrap({ querySchema: this.validator.getLogs }, async (req, res) => {
        const { code, ...data } = await this.service.getDashboardAnalytics(req);
        res.status(code).json(data);
    });
    // 2. Request List Stream API: GET /administration/server-logs/requests
    getRequestList = this.asyncWrapper.wrap({ querySchema: this.validator.getLogs }, async (req, res) => {
        const { code, ...data } = await this.service.getRequestList(req);
        res.status(code).json(data);
    });
    // Combined Server Logs API (Analytics + Request Stream): GET /administration/server-logs
    getLogs = this.asyncWrapper.wrap({ querySchema: this.validator.getLogs }, async (req, res) => {
        const { code, ...data } = await this.service.getLogs(req);
        res.status(code).json(data);
    });
    // Single Log or Crash Details API: GET /administration/server-logs/:id
    getSingleLog = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamStringValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.getSingleLog(req);
        res.status(code).json(data);
    });
    // 3. Reset Logs API: POST & DELETE /administration/server-logs/reset
    resetLogs = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.service.deleteAllLogs(req);
        res.status(code).json(data);
    });
}
exports.default = AdminServerLogController;
