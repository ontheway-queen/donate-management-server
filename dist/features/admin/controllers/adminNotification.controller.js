"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const adminNotification_service_1 = __importDefault(require("../services/adminNotification.service"));
class AdminNotificationController extends abstract_controller_1.default {
    service = new adminNotification_service_1.default();
    constructor() {
        super();
    }
    // Get notifications for admin (last 100)
    getNotification = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.service.getNotification(req);
        res.status(code).json(data);
    });
    // Read single notification
    readNotification = this.asyncWrapper.wrap({ paramSchema: this.commonValidator.singleParamNumValidator() }, async (req, res) => {
        const { code, ...data } = await this.service.readNotification(req);
        res.status(code).json(data);
    });
    // Mark all notifications as read
    markAllReadNotification = this.asyncWrapper.wrap(null, async (req, res) => {
        const { code, ...data } = await this.service.markAllReadNotification(req);
        res.status(code).json(data);
    });
}
exports.default = AdminNotificationController;
