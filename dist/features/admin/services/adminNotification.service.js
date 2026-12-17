"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
class AdminNotificationService extends abstract_service_1.default {
    constructor() {
        super();
    }
    /* ===================== GET NOTIFICATIONS FOR ADMIN ===================== */
    async getNotification(req) {
        const { user_id, create_date } = req.admin;
        const notificationModel = this.Model.notificationModel();
        const data = await notificationModel.getAllNotification({
            user_id,
            user_created_at: create_date,
            source: 'Admin',
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            data,
        };
    }
    /* ===================== READ SINGLE NOTIFICATION ===================== */
    async readNotification(req) {
        const { user_id } = req.admin;
        const notification_id = Number(req.params.id);
        const notificationModel = this.Model.notificationModel();
        await notificationModel.markAsRead({
            notification_id,
            user_id,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: 'Notification marked as read successfully',
        };
    }
    /* ===================== MARK ALL AS READ ===================== */
    async markAllReadNotification(req) {
        const { user_id, create_date } = req.admin;
        const notificationModel = this.Model.notificationModel();
        await notificationModel.markAllAsRead({
            user_id,
            user_created_at: create_date,
            source: 'Admin',
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: 'All notifications marked as read successfully',
        };
    }
}
exports.default = AdminNotificationService;
