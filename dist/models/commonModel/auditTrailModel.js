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
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../../database/schema");
const projectConstants_1 = require("../../utils/constants/projectConstants");
__exportStar(require("../../utils/modelTypes/commonModelTypes/auditTrailModel.types"), exports);
class AuditTrailModel {
    db;
    constructor(db) {
        this.db = db;
    }
    // Create Audit Trail Record
    async createAudit(payload) {
        return await this.db
            .insert(schema_1.auditTrail)
            .values(payload)
            .returning({ id: schema_1.auditTrail.id });
    }
    // Get Audit Trail Records with Filters and Pagination
    async getAudits(filter) {
        const { created_by, source, type, from_date, to_date, filter: searchFilter, limit, skip, with_total, } = filter;
        const conditions = [];
        if (created_by)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.auditTrail.created_by, created_by));
        if (source)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.auditTrail.source, source));
        if (type)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.auditTrail.type, type));
        if (from_date && to_date) {
            conditions.push((0, drizzle_orm_1.between)(schema_1.auditTrail.created_at, new Date(from_date), new Date(to_date)));
        }
        if (searchFilter) {
            const trimmed = `%${searchFilter.trim()}%`;
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.auditTrail.details, trimmed), (0, drizzle_orm_1.ilike)(schema_1.users.name, trimmed)));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const data = await this.db
            .select({
            id: schema_1.auditTrail.id,
            created_by: schema_1.auditTrail.created_by,
            type: schema_1.auditTrail.type,
            source: schema_1.auditTrail.source,
            details: schema_1.auditTrail.details,
            payload: schema_1.auditTrail.payload,
            created_at: schema_1.auditTrail.created_at,
            creator_name: (0, drizzle_orm_1.sql) `${schema_1.users.name}`,
            creator_email: (0, drizzle_orm_1.sql) `${schema_1.users.email}`,
        })
            .from(schema_1.auditTrail)
            .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.auditTrail.created_by, schema_1.users.id))
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.desc)(schema_1.auditTrail.id))
            .limit(limit || projectConstants_1.DATA_LIMIT)
            .offset(skip || 0);
        let total = 0;
        if (with_total) {
            const [totalRow] = await this.db
                .select({ total: (0, drizzle_orm_1.countDistinct)(schema_1.auditTrail.id) })
                .from(schema_1.auditTrail)
                .leftJoin(schema_1.users, (0, drizzle_orm_1.eq)(schema_1.auditTrail.created_by, schema_1.users.id))
                .where(whereClause);
            total = totalRow ? Number(totalRow.total) : 0;
        }
        return { data, total };
    }
}
exports.default = AuditTrailModel;
