"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const projectConstants_1 = require("../../utils/constants/projectConstants");
const schema_1 = __importDefault(require("../../utils/miscellaneous/schema"));
class NotificationModel extends schema_1.default {
    db;
    constructor(db) {
        super();
        this.db = db;
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: CREATE
       ========================================================== */
    async createNotification(payload) {
        return await this.db('notification')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload, 'id');
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: GET ALL
       ========================================================== */
    async getAllNotification(filter) {
        const query = this.db('notification AS n')
            .withSchema(this.DBO_SCHEMA)
            .select('n.id', 'n.message', 'n.ref_id', 'n.type', 'n.source', 'n.target_audience', 'n.created_at', this.db.raw('COALESCE(nu.is_read, false) AS is_read'), 'nu.read_at')
            .leftJoin(`notification_user AS nu`, (join) => {
            join
                .on('nu.notification_id', 'n.id')
                .andOnVal('nu.user_id', filter.user_id);
        })
            .where((qb) => {
            qb.where((qqb) => {
                qqb
                    .where('n.target_audience', 'All')
                    .andWhere('n.created_at', '>=', filter.user_created_at);
            }).orWhere('nu.user_id', filter.user_id);
            if (filter.ref_id) {
                qb.andWhere('n.ref_id', filter.ref_id);
            }
            if (filter.type) {
                qb.andWhere('n.type', filter.type);
            }
            if (filter.target_audience) {
                qb.andWhere('n.target_audience', filter.target_audience);
            }
        })
            .andWhere('n.source', filter.source)
            .orderBy('n.id', 'desc')
            .limit(projectConstants_1.DATA_LIMIT);
        return await query;
    }
    async getAllNotificationIds(filter) {
        return await this.db('notification AS n')
            .withSchema(this.DBO_SCHEMA)
            .pluck('n.id')
            .where((qb) => {
            qb.where('n.source', filter.source);
            if (filter.ref_id) {
                qb.andWhere('n.ref_id', filter.ref_id);
            }
            if (filter.type) {
                qb.andWhere('n.type', filter.type);
            }
            if (filter.target_audience) {
                qb.andWhere('n.target_audience', filter.target_audience);
            }
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: DELETE
       ========================================================== */
    async deleteNotification(filter) {
        return await this.db('notification')
            .withSchema(this.DBO_SCHEMA)
            .delete()
            .where((qb) => {
            qb.where('id', filter.id);
            qb.andWhere('source', filter.source);
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION
       TABLE : dbo.notification
       ACTION: DELETE BULK
       ========================================================== */
    async deleteNotificationBulk(filter) {
        return await this.db('notification')
            .withSchema(this.DBO_SCHEMA)
            .delete()
            .where((qb) => {
            qb.whereIn('id', filter.ids);
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: CREATE
       ========================================================== */
    async createNotificationUser(payload) {
        await this.db('notification_user')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload);
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: MARK AS READ (UPSERT)
       ========================================================== */
    async markAsRead(filter) {
        await this.db('notification_user')
            .withSchema(this.DBO_SCHEMA)
            .insert({
            notification_id: filter.notification_id,
            user_id: filter.user_id,
            is_read: true,
            read_at: this.db.fn.now(),
        })
            .onConflict(['notification_id', 'user_id'])
            .merge({
            is_read: true,
            read_at: this.db.fn.now(),
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: MARK ALL AS READ FOR A USER
       ========================================================== */
    async markAllAsRead(filter) {
        const unreadNotificationsQuery = this.db('notification AS n')
            .withSchema(this.DBO_SCHEMA)
            .select('n.id AS notification_id')
            .leftJoin(`notification_user AS nu`, (join) => {
            join
                .on('nu.notification_id', 'n.id')
                .andOnVal('nu.user_id', filter.user_id);
        })
            .where((qb) => {
            qb.where((qqb) => {
                qqb
                    .where('n.target_audience', 'All')
                    .andWhere('n.created_at', '>=', filter.user_created_at);
            }).orWhere('nu.user_id', filter.user_id);
        })
            .andWhereRaw('COALESCE(nu.is_read, false) = ?', [false])
            .andWhere('n.source', filter.source);
        const unreadNotifications = await unreadNotificationsQuery;
        if (unreadNotifications.length > 0) {
            const payloads = unreadNotifications.map((item) => ({
                notification_id: item.notification_id,
                user_id: filter.user_id,
                is_read: true,
                read_at: new Date(),
            }));
            await this.db('notification_user')
                .withSchema(this.DBO_SCHEMA)
                .insert(payloads)
                .onConflict(['notification_id', 'user_id'])
                .merge({
                is_read: true,
                read_at: this.db.fn.now(),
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
        return await this.db('notification_user')
            .withSchema(this.DBO_SCHEMA)
            .update(payload)
            .where({
            notification_id: filter.notification_id,
            user_id: targetUserId,
        });
    }
    /* ==========================================================
       MODULE: DBO.NOTIFICATION_USER
       TABLE : dbo.notification_user
       ACTION: DELETE
       ========================================================== */
    async deleteNotificationUser(filter) {
        return await this.db('notification_user')
            .withSchema(this.DBO_SCHEMA)
            .delete()
            .where((qb) => {
            if (filter.notification_id)
                qb.andWhere('notification_id', filter.notification_id);
            if (filter.notification_ids?.length)
                qb.whereIn('notification_id', filter.notification_ids);
            if (filter.user_id)
                qb.andWhere('user_id', filter.user_id);
            if (filter.user_ids?.length)
                qb.whereIn('user_id', filter.user_ids);
        });
    }
}
exports.default = NotificationModel;
