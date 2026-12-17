"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const authAdmin_controller_1 = __importDefault(require("../controllers/authAdmin.controller"));
class AuthAdminRouter extends abstract_router_1.default {
    controller = new authAdmin_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        this.router.route('/login').post(this.controller.login);
        this.router.route('/login/2fa').post(this.controller.login2FA);
        this.router.route('/reset-password').post(this.controller.resetPassword);
        this.router.route('/refresh').post(this.controller.refreshToken);
    }
}
exports.default = AuthAdminRouter;
