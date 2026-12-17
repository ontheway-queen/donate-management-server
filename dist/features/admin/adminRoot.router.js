"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminProfile_router_1 = __importDefault(require("./routers/adminProfile.router"));
const adminAdministration_router_1 = __importDefault(require("./routers/adminAdministration.router"));
const adminAuditTrail_router_1 = __importDefault(require("./routers/adminAuditTrail.router"));
const adminPermission_router_1 = __importDefault(require("./routers/adminPermission.router"));
const adminNotification_router_1 = __importDefault(require("./routers/adminNotification.router"));
class AdminRootRouter {
    Router = (0, express_1.Router)();
    constructor() {
        this.callRouter();
    }
    callRouter() {
        //administration (roles & admins)
        this.Router.use('/administration', new adminAdministration_router_1.default().router);
        //profile
        this.Router.use('/profile', new adminProfile_router_1.default().router);
        //notification
        this.Router.use('/notification', new adminNotification_router_1.default().router);
        //audit-trail
        this.Router.use('/audit-trail', new adminAuditTrail_router_1.default().router);
        //admin permissions (modules, sub-modules)
        this.Router.use('/permission', new adminPermission_router_1.default().router);
    }
}
exports.default = AdminRootRouter;
