"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authAdmin_router_1 = __importDefault(require("./routers/authAdmin.router"));
class AuthRootRouter {
    Router = (0, express_1.Router)();
    // Router classes
    authAdminRouter = new authAdmin_router_1.default();
    constructor() {
        // Admin auth routes
        this.Router.use('/admin', this.authAdminRouter.router);
    }
}
exports.default = AuthRootRouter;
