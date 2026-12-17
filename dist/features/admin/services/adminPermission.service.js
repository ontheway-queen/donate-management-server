"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_service_1 = __importDefault(require("../../../abstract/abstract.service"));
class AdminPermissionService extends abstract_service_1.default {
    constructor() {
        super();
    }
    /* ==========================================================
       2. MODULES
       ========================================================== */
    // Create Module
    async createModule(req) {
        const { user_id } = req.admin;
        const { name, key, icon, sort_order, is_standalone, status, route_path } = req.body;
        const model = this.Model.adminPermissionModel();
        const existing = await model.getSingleModule({ key });
        if (existing) {
            return {
                success: false,
                code: this.StatusCode.HTTP_CONFLICT,
                message: `Module with key '${key}' already exists.`,
            };
        }
        const res = await model.createModule({
            name,
            key,
            icon,
            sort_order: sort_order ?? 0,
            is_standalone: is_standalone ?? false,
            status: status ?? true,
            route_path,
        });
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'CREATE',
            source: 'Admin',
            details: `Created admin module ID: ${res[0].id} (${name})`,
            payload: req.body,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_SUCCESSFUL,
            message: this.ResMsg.HTTP_SUCCESSFUL,
            data: res[0],
        };
    }
    // Get All Modules
    async getAllModules(req) {
        const query = req.query;
        const model = this.Model.adminPermissionModel();
        const data = await model.getAllModules({
            ...query,
            with_total: true,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            ...data,
        };
    }
    // Get Single Module
    async getSingleModule(req) {
        const { id } = req.params;
        const model = this.Model.adminPermissionModel();
        const data = await model.getSingleModule({ id: Number(id) });
        if (!data) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Module not found.',
            };
        }
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            data,
        };
    }
    // Update Module
    async updateModule(req) {
        const { id } = req.params;
        const { user_id } = req.admin;
        const { name, key, icon, sort_order, is_standalone, status, route_path } = req.body;
        const model = this.Model.adminPermissionModel();
        const existing = await model.getSingleModule({ id: Number(id) });
        if (!existing) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Module not found.',
            };
        }
        if (key && key !== existing.key) {
            const checkKey = await model.getSingleModule({ key });
            if (checkKey) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_CONFLICT,
                    message: `Module with key '${key}' already exists.`,
                };
            }
        }
        await model.updateModule({
            ...(name !== undefined && { name }),
            ...(key !== undefined && { key }),
            ...(icon !== undefined && { icon }),
            ...(route_path !== undefined && { route_path }),
            ...(sort_order !== undefined && { sort_order }),
            ...(is_standalone !== undefined && { is_standalone }),
            ...(status !== undefined && { status }),
        }, Number(id));
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'UPDATE',
            source: 'Admin',
            details: `Updated admin module ID: ${id}`,
            payload: req.body,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
        };
    }
    // Delete Module
    async deleteModule(req) {
        const { id } = req.params;
        const { user_id } = req.admin;
        const model = this.Model.adminPermissionModel();
        const existing = await model.getSingleModule({ id: Number(id) });
        if (!existing) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Module not found.',
            };
        }
        await model.deleteModule(Number(id));
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'DELETE',
            source: 'Admin',
            details: `Deleted admin module ID: ${id} (${existing.name})`,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
        };
    }
    /* ==========================================================
       3. SUB-MODULES
       ========================================================== */
    // Create Sub-Module
    async createSubModule(req) {
        const { user_id } = req.admin;
        const { module_id, name, key, route_path, sort_order, status, icon } = req.body;
        const model = this.Model.adminPermissionModel();
        const checkModule = await model.getSingleModule({ id: module_id });
        if (!checkModule) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Parent module not found.',
            };
        }
        const checkDuplicate = await model.getSingleSubModule({ module_id, key });
        if (checkDuplicate) {
            return {
                success: false,
                code: this.StatusCode.HTTP_CONFLICT,
                message: `Sub-module with key '${key}' already exists in this module.`,
            };
        }
        const res = await model.createSubModule({
            module_id,
            name,
            key,
            route_path: route_path || null,
            sort_order: sort_order ?? 0,
            status: status ?? true,
            icon,
        });
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'CREATE',
            source: 'Admin',
            details: `Created admin sub-module ID: ${res[0].id} (${name})`,
            payload: req.body,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_SUCCESSFUL,
            message: this.ResMsg.HTTP_SUCCESSFUL,
            data: res[0],
        };
    }
    // Get All Sub-Modules
    async getAllSubModules(req) {
        const query = req.query;
        const model = this.Model.adminPermissionModel();
        const data = await model.getAllSubModules({
            ...query,
            with_total: true,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            ...data,
        };
    }
    // Get Single Sub-Module
    async getSingleSubModule(req) {
        const { id } = req.params;
        const model = this.Model.adminPermissionModel();
        const data = await model.getSingleSubModule({ id: Number(id) });
        if (!data) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Sub-module not found.',
            };
        }
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
            data,
        };
    }
    // Update Sub-Module
    async updateSubModule(req) {
        const { id } = req.params;
        const { user_id } = req.admin;
        const { module_id, name, key, route_path, sort_order, status, icon } = req.body;
        const model = this.Model.adminPermissionModel();
        const existing = await model.getSingleSubModule({ id: Number(id) });
        if (!existing) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Sub-module not found.',
            };
        }
        const targetModuleId = module_id !== undefined ? module_id : existing.module_id;
        if (module_id !== undefined && module_id !== existing.module_id) {
            const checkModule = await model.getSingleModule({ id: module_id });
            if (!checkModule) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_NOT_FOUND,
                    message: 'Parent module not found.',
                };
            }
        }
        if ((key && key !== existing.key) ||
            (module_id !== undefined && module_id !== existing.module_id)) {
            const checkKey = key || existing.key;
            const checkDuplicate = await model.getSingleSubModule({
                module_id: targetModuleId,
                key: checkKey,
            });
            if (checkDuplicate && checkDuplicate.id !== Number(id)) {
                return {
                    success: false,
                    code: this.StatusCode.HTTP_CONFLICT,
                    message: `Sub-module with key '${checkKey}' already exists in this module.`,
                };
            }
        }
        await model.updateSubModule({
            ...(module_id !== undefined && { module_id }),
            ...(name !== undefined && { name }),
            ...(key !== undefined && { key }),
            ...(icon !== undefined && { icon }),
            ...(route_path !== undefined && { route_path }),
            ...(sort_order !== undefined && { sort_order }),
            ...(status !== undefined && { status }),
        }, Number(id));
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'UPDATE',
            source: 'Admin',
            details: `Updated admin sub-module ID: ${id}`,
            payload: req.body,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
        };
    }
    // Delete Sub-Module
    async deleteSubModule(req) {
        const { id } = req.params;
        const { user_id } = req.admin;
        const model = this.Model.adminPermissionModel();
        const existing = await model.getSingleSubModule({ id: Number(id) });
        if (!existing) {
            return {
                success: false,
                code: this.StatusCode.HTTP_NOT_FOUND,
                message: 'Sub-module not found.',
            };
        }
        await model.deleteSubModule(Number(id));
        await this.insertAuditTrail({
            created_by: user_id,
            type: 'DELETE',
            source: 'Admin',
            details: `Deleted admin sub-module ID: ${id} (${existing.name})`,
        });
        return {
            success: true,
            code: this.StatusCode.HTTP_OK,
            message: this.ResMsg.HTTP_OK,
        };
    }
}
exports.default = AdminPermissionService;
