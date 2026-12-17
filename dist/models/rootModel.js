"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../app/database");
const commonModel_1 = __importDefault(require("./commonModel/commonModel"));
const userAdmin_model_1 = __importDefault(require("./adminModel/userAdmin.model"));
const auditTrailModel_1 = __importDefault(require("./commonModel/auditTrailModel"));
const notification_model_1 = __importDefault(require("./commonModel/notification.model"));
const adminPermission_model_1 = __importDefault(require("./adminModel/adminPermission.model"));
class Models {
    CommonModel(trx) {
        return new commonModel_1.default(trx || database_1.db);
    }
    //User Admin Model
    userAdminModel(trx) {
        return new userAdmin_model_1.default(trx || database_1.db);
    }
    //Admin Permission Model
    adminPermissionModel(trx) {
        return new adminPermission_model_1.default(trx || database_1.db);
    }
    //Audit Trail Model
    auditTrailModel(trx) {
        return new auditTrailModel_1.default(trx || database_1.db);
    }
    //Notification Model
    notificationModel(trx) {
        return new notification_model_1.default(trx || database_1.db);
    }
}
exports.default = Models;
