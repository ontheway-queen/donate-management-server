"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const adminAuditTrail_controller_1 = __importDefault(require("../controllers/adminAuditTrail.controller"));
class AdminAuditTrailRouter extends abstract_router_1.default {
    controller = new adminAuditTrail_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        // GET / - Get All Audit Trails with Filters
        this.router.route('/').get(this.controller.getAllAudits);
    }
}
exports.default = AdminAuditTrailRouter;
