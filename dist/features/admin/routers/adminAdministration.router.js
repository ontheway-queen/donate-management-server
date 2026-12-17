"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const adminAdministration_controller_1 = __importDefault(require("../controllers/adminAdministration.controller"));
const adminPermission_controller_1 = __importDefault(require("../controllers/adminPermission.controller"));
const adminServerLog_controller_1 = __importDefault(require("../controllers/adminServerLog.controller"));
class AdminAdministrationRouter extends abstract_router_1.default {
    controller = new adminAdministration_controller_1.default();
    permissionController = new adminPermission_controller_1.default();
    serverLogController = new adminServerLog_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        // ========================
        // ROLE ROUTES
        // ========================
        // POST /administration/role  - Create a role
        // GET  /administration/role  - Get all roles
        this.router
            .route('/role')
            .post(this.controller.createRole)
            .get(this.controller.getAllRoles);
        // GET    /administration/role/:id  - Get single role (with permissions)
        // PATCH  /administration/role/:id  - Update role
        // DELETE /administration/role/:id  - Delete role
        this.router
            .route('/role/:id')
            .get(this.controller.getSingleRole)
            .patch(this.controller.updateRole)
            .delete(this.controller.deleteRole);
        // ========================
        // ADMIN ROUTES
        // ========================
        // POST /administration/admin  - Create an admin
        // GET  /administration/admin  - Get all admins
        this.router
            .route('/admin')
            .post(this.uploader.cloudUploadRaw(this.fileFolders.ADMIN_FILES, ['photo']), this.controller.createAdmin)
            .get(this.controller.getAllAdmins);
        // GET    /administration/admin/:id  - Get single admin
        // PATCH  /administration/admin/:id  - Update admin
        // DELETE /administration/admin/:id  - Delete admin
        this.router
            .route('/admin/:id')
            .get(this.controller.getSingleAdmin)
            .patch(this.uploader.cloudUploadRaw(this.fileFolders.ADMIN_FILES, ['photo']), this.controller.updateAdmin)
            .delete(this.controller.deleteAdmin);
        // ========================
        // MODULE ROUTES
        // ========================
        this.router
            .route('/module')
            .post(this.permissionController.createModule)
            .get(this.permissionController.getAllModules);
        this.router
            .route('/modules')
            .post(this.permissionController.createModule)
            .get(this.permissionController.getAllModules);
        this.router
            .route('/module/:id')
            .get(this.permissionController.getSingleModule)
            .patch(this.permissionController.updateModule)
            .delete(this.permissionController.deleteModule);
        this.router
            .route('/modules/:id')
            .get(this.permissionController.getSingleModule)
            .patch(this.permissionController.updateModule)
            .delete(this.permissionController.deleteModule);
        // ========================
        // SUB-MODULE ROUTES
        // ========================
        this.router
            .route('/sub-module')
            .post(this.permissionController.createSubModule)
            .get(this.permissionController.getAllSubModules);
        this.router
            .route('/sub-modules')
            .post(this.permissionController.createSubModule)
            .get(this.permissionController.getAllSubModules);
        this.router
            .route('/sub-module/:id')
            .get(this.permissionController.getSingleSubModule)
            .patch(this.permissionController.updateSubModule)
            .delete(this.permissionController.deleteSubModule);
        this.router
            .route('/sub-modules/:id')
            .get(this.permissionController.getSingleSubModule)
            .patch(this.permissionController.updateSubModule)
            .delete(this.permissionController.deleteSubModule);
        // ========================
        // SERVER LOG & TRAFFIC ROUTES
        // ========================
        // 1. Dashboard Traffic Analytics: GET /administration/server-logs/dashboard
        this.router.get('/server-logs/dashboard', this.serverLogController.getDashboard);
        // 2. Live Request Stream List: GET /administration/server-logs/requests
        this.router.get('/server-logs/requests', this.serverLogController.getRequestList);
        // 3. Reset / Purge Logs: POST & DELETE /administration/server-logs/reset
        this.router
            .route('/server-logs/reset')
            .post(this.serverLogController.resetLogs)
            .delete(this.serverLogController.resetLogs);
        // 4. Combined Server Logs (Analytics + Stream): GET /administration/server-logs
        this.router.get('/server-logs', this.serverLogController.getLogs);
        // 5. Single Log or Last Crash Details: GET /administration/server-logs/:id
        this.router.get('/server-logs/:id', this.serverLogController.getSingleLog);
    }
}
exports.default = AdminAdministrationRouter;
