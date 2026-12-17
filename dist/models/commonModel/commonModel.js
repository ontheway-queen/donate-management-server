"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../../database/schema");
const projectConstants_1 = require("../../utils/constants/projectConstants");
class CommonModel {
    db;
    constructor(db) {
        this.db = db;
    }
    // get otp
    async getOTP(payload) {
        const conditions = [
            (0, drizzle_orm_1.eq)(schema_1.emailOtp.email, payload.email),
            (0, drizzle_orm_1.eq)(schema_1.emailOtp.type, payload.type),
            (0, drizzle_orm_1.eq)(schema_1.emailOtp.matched, false),
            (0, drizzle_orm_1.sql) `${schema_1.emailOtp.create_date} + interval '${drizzle_orm_1.sql.raw(String(projectConstants_1.OTP_DEFAULT_EXPIRY))} minutes' > NOW()`,
        ];
        return await this.db
            .select({
            id: schema_1.emailOtp.id,
            otp: schema_1.emailOtp.hashed_otp,
            tried: (0, drizzle_orm_1.sql) `COALESCE(${schema_1.emailOtp.tried}, 0)`,
        })
            .from(schema_1.emailOtp)
            .where((0, drizzle_orm_1.and)(...conditions));
    }
    // insert OTP
    async insertOTP(payload) {
        return await this.db.insert(schema_1.emailOtp).values(payload);
    }
    // update otp
    async updateOTP(payload, where) {
        const conditions = [(0, drizzle_orm_1.eq)(schema_1.emailOtp.id, where.id)];
        const updateData = {
            tried: payload.tried,
        };
        if (payload.matched !== undefined) {
            updateData.matched = Boolean(payload.matched);
        }
        return await this.db
            .update(schema_1.emailOtp)
            .set(updateData)
            .where((0, drizzle_orm_1.and)(...conditions));
    }
    // insert auth session
    async insertAuthSessions(payload) {
        return await this.db
            .insert(schema_1.authSessions)
            .values(payload)
            .returning({ id: schema_1.authSessions.id });
    }
    // update auth session
    async updateAuthSessions(payload, query) {
        if (!query.id && !query.user_id) {
            throw new Error('updateAuthSessions must specify at least id or user_id');
        }
        const conditions = [];
        if (query.id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.id, query.id));
        if (query.user_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.user_id, query.user_id));
        return await this.db
            .update(schema_1.authSessions)
            .set(payload)
            .where((0, drizzle_orm_1.and)(...conditions));
    }
    // get auth session
    async getAuthSessions(query) {
        const conditions = [];
        if (query.user_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.user_id, query.user_id));
        if (query.id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.id, query.id));
        if (query.is_revoked !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.is_revoked, query.is_revoked));
        }
        if (query.expired !== undefined) {
            if (query.expired) {
                conditions.push((0, drizzle_orm_1.lte)(schema_1.authSessions.expires_at, (0, drizzle_orm_1.sql) `NOW()`));
            }
            else {
                conditions.push((0, drizzle_orm_1.gt)(schema_1.authSessions.expires_at, (0, drizzle_orm_1.sql) `NOW()`));
            }
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        return await this.db
            .select()
            .from(schema_1.authSessions)
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.desc)(schema_1.authSessions.expires_at));
    }
    // delete auth session
    async deleteAuthSessions({ id, user_id, not_id, }) {
        const conditions = [];
        if (id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.id, id));
        if (not_id)
            conditions.push((0, drizzle_orm_1.ne)(schema_1.authSessions.id, not_id));
        if (user_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.authSessions.user_id, user_id));
        if (!conditions.length) {
            throw new Error('deleteAuthSessions must specify at least one condition');
        }
        return await this.db.delete(schema_1.authSessions).where((0, drizzle_orm_1.and)(...conditions));
    }
    // insert Last no
    async insertLastNo(payload) {
        return await this.db.insert(schema_1.lastNo).values(payload);
    }
    // Get last no
    async getLastNo(payload) {
        const [row] = await this.db
            .select()
            .from(schema_1.lastNo)
            .where((0, drizzle_orm_1.eq)(schema_1.lastNo.type, payload.type))
            .limit(1);
        return row;
    }
    // Update last no
    async updateLastNo(payload, where) {
        return await this.db
            .update(schema_1.lastNo)
            .set(payload)
            .where((0, drizzle_orm_1.eq)(schema_1.lastNo.type, where.type));
    }
    // insert Media Files
    async insertMediaFiles(payload) {
        return await this.db
            .insert(schema_1.mediaFiles)
            .values(payload)
            .returning({ id: schema_1.mediaFiles.id });
    }
    // get single Media File
    async getSingleMediaFile(id) {
        const [row] = await this.db
            .select()
            .from(schema_1.mediaFiles)
            .where((0, drizzle_orm_1.eq)(schema_1.mediaFiles.id, id))
            .limit(1);
        return row;
    }
    // delete Media File
    async deleteMediaFile(id) {
        return await this.db.delete(schema_1.mediaFiles).where((0, drizzle_orm_1.eq)(schema_1.mediaFiles.id, id));
    }
    // get Media Files
    async getMediaFiles(payload) {
        const { limit, skip, search } = payload;
        const whereClause = search
            ? (0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.mediaFiles.title, `%${search}%`), (0, drizzle_orm_1.ilike)(schema_1.mediaFiles.description, `%${search}%`), (0, drizzle_orm_1.ilike)(schema_1.mediaFiles.file_type, `%${search}%`))
            : undefined;
        return await this.db
            .select()
            .from(schema_1.mediaFiles)
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.desc)(schema_1.mediaFiles.id))
            .limit(limit || projectConstants_1.DATA_LIMIT)
            .offset(skip || 0);
    }
}
exports.default = CommonModel;
