"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const adminNotification_controller_1 = __importDefault(require("../controllers/adminNotification.controller"));
class AdminNotificationRouter extends abstract_router_1.default {
    controller = new adminNotification_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        // Get notifications for admin (last 100)
        this.router.route('/').get(this.controller.getNotification);
        // Mark all notifications as read
        this.router
            .route('/read-all')
            .post(this.controller.markAllReadNotification);
        // Mark single notification as read
        this.router.route('/:id/read').post(this.controller.readNotification);
    }
}
exports.default = AdminNotificationRouter;
