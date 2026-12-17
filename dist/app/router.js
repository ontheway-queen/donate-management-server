"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authRoot_router_1 = __importDefault(require("../features/auth/authRoot.router"));
class RootRouter {
    router = (0, express_1.Router)();
    authRootRouter = new authRoot_router_1.default();
    constructor() {
        this.initRoutes();
    }
    initRoutes() {
        // Auth feature router mounted at /api/v1/auth
        this.router.use('/auth', this.authRootRouter.Router);
    }
}
exports.default = RootRouter;
