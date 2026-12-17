"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
class AdminAuditTrailService extends abstract_service_1.default {
    constructor() {
        super();
    }
    /* ===================== GET ALL AUDIT TRAILS ===================== */
    async getAllAudits(req) {
        const { source, type, created_by, from_date, to_date, filter, limit, skip, } = req.query;
        const auditTrailModel = this.Model.auditTrailModel();
        const { data, total } = await auditTrailModel.getAudits({
            source,
            type,
            created_by: created_by ? Number(created_by) : undefined,
            from_date: from_date ? String(from_date) : undefined,
            to_date: to_date ? String(to_date) : undefined,
            filter: filter ? String(filter) : undefined,
            limit: limit ? Number(limit) : undefined,
            skip: skip ? Number(skip) : undefined,
            with_total: true,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            total,
            data,
        };
    }
}
exports.default = AdminAuditTrailService;
