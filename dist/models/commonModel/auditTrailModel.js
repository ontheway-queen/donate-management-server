"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const projectConstants_1 = require("../../utils/constants/projectConstants");
const schema_1 = __importDefault(require("../../utils/miscellaneous/schema"));
__exportStar(require("../../utils/modelTypes/commonModelTypes/auditTrailModel.types"), exports);
class AuditTrailModel extends schema_1.default {
    db;
    constructor(db) {
        super();
        this.db = db;
    }
    // Create Audit Trail Record
    async createAudit(payload) {
        return await this.db('audit_trail')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload, 'id');
    }
    // Get Audit Trail Records with Filters and Pagination
    async getAudits(filter) {
        const { created_by, source, type, from_date, to_date, filter: searchFilter, limit, skip, with_total, } = filter;
        const query = this.db('audit_trail as at')
            .withSchema(this.DBO_SCHEMA)
            .joinRaw(`left join ${this.ADMIN_SCHEMA}.user_admin as ua on at.created_by = ua.id AND at.source = ?`, ['Admin'])
            .where((qb) => {
            if (created_by) {
                qb.andWhere('at.created_by', created_by);
            }
            if (source) {
                qb.andWhere('at.source', source);
            }
            if (type) {
                qb.andWhere('at.type', type);
            }
            if (from_date && to_date) {
                qb.andWhereBetween('at.created_at', [from_date, to_date]);
            }
            else if (from_date) {
                qb.andWhere('at.created_at', '>=', from_date);
            }
            else if (to_date) {
                qb.andWhere('at.created_at', '<=', to_date);
            }
            if (searchFilter) {
                qb.andWhere((sqb) => {
                    sqb
                        .whereILike('at.details', `%${searchFilter.trim()}%`)
                        .orWhereILike('ue.name', `%${searchFilter.trim()}%`);
                });
            }
        });
        const data = await query
            .clone()
            .select('at.*', this.db.raw('COALESCE(ue.name) as creator_name'), this.db.raw('COALESCE(ue.email) as creator_email'), 'ue.employee_id as creator_employee_code')
            .orderBy('at.id', 'desc')
            .limit(limit || projectConstants_1.DATA_LIMIT)
            .offset(skip || 0);
        let total = 0;
        if (with_total) {
            total = await query
                .clone()
                .countDistinct('at.id as total')
                .first()
                .then((res) => (res ? Number(res.total) : 0));
        }
        return { data, total };
    }
}
exports.default = AuditTrailModel;
