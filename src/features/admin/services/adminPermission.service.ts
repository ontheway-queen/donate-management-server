import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';
import {
  ICreateModuleReqBody,
  ICreateSubModuleReqBody,
  IGetModuleReqQuery,
  IGetSubModuleReqQuery,
  IUpdateModuleReqBody,
  IUpdateSubModuleReqBody,
} from '../utils/types/adminPermission.types';

export default class AdminPermissionService extends AbstractServices {
  constructor() {
    super();
  }

  /* ==========================================================
     2. MODULES
     ========================================================== */

  // Create Module
  public async createModule(req: Request) {
    const { user_id } = req.admin;
    const { name, key, icon, sort_order, is_standalone, status, route_path } =
      req.body as ICreateModuleReqBody;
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
  public async getAllModules(req: Request) {
    const query = req.query as unknown as IGetModuleReqQuery;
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
  public async getSingleModule(req: Request) {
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
  public async updateModule(req: Request) {
    const { id } = req.params;
    const { user_id } = req.admin;
    const { name, key, icon, sort_order, is_standalone, status, route_path } =
      req.body as IUpdateModuleReqBody;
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

    await model.updateModule(
      {
        ...(name !== undefined && { name }),
        ...(key !== undefined && { key }),
        ...(icon !== undefined && { icon }),
        ...(route_path !== undefined && { route_path }),
        ...(sort_order !== undefined && { sort_order }),
        ...(is_standalone !== undefined && { is_standalone }),
        ...(status !== undefined && { status }),
      },
      Number(id),
    );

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
  public async deleteModule(req: Request) {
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
  public async createSubModule(req: Request) {
    const { user_id } = req.admin;
    const { module_id, name, key, route_path, sort_order, status, icon } =
      req.body as ICreateSubModuleReqBody;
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
  public async getAllSubModules(req: Request) {
    const query = req.query as unknown as IGetSubModuleReqQuery;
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
  public async getSingleSubModule(req: Request) {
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
  public async updateSubModule(req: Request) {
    const { id } = req.params;
    const { user_id } = req.admin;
    const { module_id, name, key, route_path, sort_order, status, icon } =
      req.body as IUpdateSubModuleReqBody;
    const model = this.Model.adminPermissionModel();

    const existing = await model.getSingleSubModule({ id: Number(id) });
    if (!existing) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: 'Sub-module not found.',
      };
    }

    const targetModuleId =
      module_id !== undefined ? module_id : existing.module_id;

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

    if (
      (key && key !== existing.key) ||
      (module_id !== undefined && module_id !== existing.module_id)
    ) {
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

    await model.updateSubModule(
      {
        ...(module_id !== undefined && { module_id }),
        ...(name !== undefined && { name }),
        ...(key !== undefined && { key }),
        ...(icon !== undefined && { icon }),
        ...(route_path !== undefined && { route_path }),
        ...(sort_order !== undefined && { sort_order }),
        ...(status !== undefined && { status }),
      },
      Number(id),
    );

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
  public async deleteSubModule(req: Request) {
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
