"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const adminPermission_controller_1 = __importDefault(require("../controllers/adminPermission.controller"));
class AdminPermissionRouter extends abstract_router_1.default {
    controller = new adminPermission_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        /* ===================== MODULES ===================== */
        this.router
            .route('/modules')
            .post(this.controller.createModule)
            .get(this.controller.getAllModules);
        this.router
            .route('/module')
            .post(this.controller.createModule)
            .get(this.controller.getAllModules);
        this.router
            .route('/modules/:id')
            .get(this.controller.getSingleModule)
            .patch(this.controller.updateModule)
            .delete(this.controller.deleteModule);
        this.router
            .route('/module/:id')
            .get(this.controller.getSingleModule)
            .patch(this.controller.updateModule)
            .delete(this.controller.deleteModule);
        /* ===================== SUB-MODULES ===================== */
        this.router
            .route('/sub-modules')
            .post(this.controller.createSubModule)
            .get(this.controller.getAllSubModules);
        this.router
            .route('/sub-module')
            .post(this.controller.createSubModule)
            .get(this.controller.getAllSubModules);
        this.router
            .route('/sub-modules/:id')
            .get(this.controller.getSingleSubModule)
            .patch(this.controller.updateSubModule)
            .delete(this.controller.deleteSubModule);
        this.router
            .route('/sub-module/:id')
            .get(this.controller.getSingleSubModule)
            .patch(this.controller.updateSubModule)
            .delete(this.controller.deleteSubModule);
    }
}
exports.default = AdminPermissionRouter;
