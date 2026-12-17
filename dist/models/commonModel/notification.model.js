"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../../database/schema");
const projectConstants_1 = require("../../utils/constants/projectConstants");
class NotificationModel {
    db;
    constructor(db) {
        this.db = db;
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: CREATE
       ========================================================== */
    async createNotification(payload) {
        return await this.db
            .insert(schema_1.notification)
            .values(payload)
            .returning({ id: schema_1.notification.id });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: GET ALL
       ========================================================== */
    async getAllNotification(filter) {
        const conditions = [
            (0, drizzle_orm_1.or)((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notification.target_audience, 'ALL'), (0, drizzle_orm_1.gte)(schema_1.notification.created_at, new Date(filter.user_created_at))), (0, drizzle_orm_1.eq)(schema_1.notification.user_id, filter.user_id), (0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, filter.user_id)),
        ];
        if (filter.ref_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.ref_id, filter.ref_id));
        if (filter.type)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.type, filter.type));
        if (filter.target_audience) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.target_audience, filter.target_audience));
        }
        return await this.db
            .select({
            id: schema_1.notification.id,
            message: schema_1.notification.message,
            ref_id: schema_1.notification.ref_id,
            type: schema_1.notification.type,
            user_id: schema_1.notification.user_id,
            target_audience: schema_1.notification.target_audience,
            created_at: schema_1.notification.created_at,
            is_read: (0, drizzle_orm_1.sql) `COALESCE(${schema_1.notificationUser.is_read}, false)`,
            read_at: schema_1.notificationUser.read_at,
        })
            .from(schema_1.notification)
            .leftJoin(schema_1.notificationUser, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notificationUser.notification_id, schema_1.notification.id), (0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, filter.user_id)))
            .where((0, drizzle_orm_1.and)(...conditions))
            .orderBy((0, drizzle_orm_1.desc)(schema_1.notification.id))
            .limit(projectConstants_1.DATA_LIMIT);
    }
    async getAllNotificationIds(filter) {
        const conditions = [];
        if (filter.ref_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.ref_id, filter.ref_id));
        if (filter.type)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.type, filter.type));
        if (filter.target_audience) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.target_audience, filter.target_audience));
        }
        if (filter.user_id) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notification.user_id, filter.user_id));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const rows = await this.db
            .select({ id: schema_1.notification.id })
            .from(schema_1.notification)
            .where(whereClause);
        return rows.map((r) => r.id);
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: DELETE
       ========================================================== */
    async deleteNotification(filter) {
        const res = await this.db
            .delete(schema_1.notification)
            .where((0, drizzle_orm_1.eq)(schema_1.notification.id, filter.id));
        return res.rowCount ?? 0;
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: DELETE BULK
       ========================================================== */
    async deleteNotificationBulk(filter) {
        if (!filter.ids.length)
            return 0;
        const res = await this.db
            .delete(schema_1.notification)
            .where((0, drizzle_orm_1.inArray)(schema_1.notification.id, filter.ids));
        return res.rowCount ?? 0;
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: CREATE
       ========================================================== */
    async createNotificationUser(payload) {
        const rows = (Array.isArray(payload) ? payload : [payload]).map((row) => ({
            ...row,
            read_at: row.read_at ? new Date(row.read_at) : null,
        }));
        if (!rows.length)
            return;
        await this.db.insert(schema_1.notificationUser).values(rows);
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: MARK AS READ (UPSERT)
       ========================================================== */
    async markAsRead(filter) {
        await this.db
            .insert(schema_1.notificationUser)
            .values({
            notification_id: filter.notification_id,
            user_id: filter.user_id,
            is_read: true,
            read_at: new Date(),
        })
            .onConflictDoUpdate({
            target: [schema_1.notificationUser.notification_id, schema_1.notificationUser.user_id],
            set: {
                is_read: true,
                read_at: (0, drizzle_orm_1.sql) `NOW()`,
            },
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: MARK ALL AS READ FOR A USER
       ========================================================== */
    async markAllAsRead(filter) {
        const unreadNotifications = await this.db
            .select({ notification_id: schema_1.notification.id })
            .from(schema_1.notification)
            .leftJoin(schema_1.notificationUser, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notificationUser.notification_id, schema_1.notification.id), (0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, filter.user_id)))
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.or)((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notification.target_audience, 'ALL'), (0, drizzle_orm_1.gte)(schema_1.notification.created_at, new Date(filter.user_created_at))), (0, drizzle_orm_1.eq)(schema_1.notification.user_id, filter.user_id), (0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, filter.user_id)), (0, drizzle_orm_1.sql) `COALESCE(${schema_1.notificationUser.is_read}, false) = false`));
        if (unreadNotifications.length > 0) {
            const payloads = unreadNotifications.map((item) => ({
                notification_id: item.notification_id,
                user_id: filter.user_id,
                is_read: true,
                read_at: new Date(),
            }));
            await this.db
                .insert(schema_1.notificationUser)
                .values(payloads)
                .onConflictDoUpdate({
                target: [schema_1.notificationUser.notification_id, schema_1.notificationUser.user_id],
                set: {
                    is_read: true,
                    read_at: (0, drizzle_orm_1.sql) `NOW()`,
                },
            });
        }
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: UPDATE
       ========================================================== */
    async updateNotificationUser(payload, filter) {
        const targetUserId = (filter.user_id ?? filter.employee_id);
        const res = await this.db
            .update(schema_1.notificationUser)
            .set(payload)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.notificationUser.notification_id, filter.notification_id), (0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, targetUserId)));
        return res.rowCount ?? 0;
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: DELETE
       ========================================================== */
    async deleteNotificationUser(filter) {
        const conditions = [];
        if (filter.notification_id) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notificationUser.notification_id, filter.notification_id));
        }
        if (filter.notification_ids?.length) {
            conditions.push((0, drizzle_orm_1.inArray)(schema_1.notificationUser.notification_id, filter.notification_ids));
        }
        if (filter.user_id) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.notificationUser.user_id, filter.user_id));
        }
        if (filter.user_ids?.length) {
            conditions.push((0, drizzle_orm_1.inArray)(schema_1.notificationUser.user_id, filter.user_ids));
        }
        if (!conditions.length)
            return 0;
        const res = await this.db
            .delete(schema_1.notificationUser)
            .where((0, drizzle_orm_1.and)(...conditions));
        return res.rowCount ?? 0;
    }
}
exports.default = NotificationModel;
