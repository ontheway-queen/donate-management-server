"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authRoot_router_1 = __importDefault(require("../features/auth/authRoot.router"));
const adminRoot_router_1 = __importDefault(require("../features/admin/adminRoot.router"));
const authChecker_1 = __importDefault(require("../middleware/authChecker/authChecker"));
class RootRouter {
    router = (0, express_1.Router)();
    authRootRouter = new authRoot_router_1.default();
    adminRootRouter = new adminRoot_router_1.default();
    authChecker = new authChecker_1.default();
    constructor() {
        this.initRoutes();
    }
    initRoutes() {
        // Auth feature router mounted at /api/v1/auth
        this.router.use('/auth', this.authRootRouter.Router);
        this.router.use('/admin', this.authChecker.adminAuthChecker, this.adminRootRouter.Router);
    }
}
exports.default = RootRouter;
