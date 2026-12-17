import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';
import Lib from '../../../utils/lib/lib';
import {
  ICreateAdminReqBody,
  ICreateRoleReqBody,
  IGetAdminsFilterQuery,
  IGetRolesFilterQuery,
  IUpdateAdminReqBody,
  IUpdateRoleReqBody,
} from '../utils/types/adminAdministration.types';
import {
  IAdminCreatePayload,
  IInsertAdminRolePermissionPayload,
} from '../../../utils/modelTypes/adminModelTypes/userAdminModel.types';
import CustomError from '../../../utils/lib/customError';

export default class AdminAdministrationService extends AbstractServices {
  constructor() {
    super();
  }

  // ========================
  // ROLE SERVICES
  // ========================

  // Create Role
  public async createRole(req: Request) {
    return this.db.transaction(async (trx) => {
      const { user_id } = req.admin;
      const { name, permissions, description } = req.body as ICreateRoleReqBody;

      const userAdminModel = this.Model.userAdminModel(trx);
      const adminPermissionModel = this.Model.adminPermissionModel(trx);

      // Check if role with same name already exists
      const checkRole = await userAdminModel.checkRole({ name });

      if (checkRole) {
        return {
          success: false,
          code: this.StatusCode.HTTP_CONFLICT,
          message: 'Role with this name already exists',
        };
      }

      const res = await userAdminModel.createRole({
        name,
        created_by: user_id,
        description,
      });

      const role_id = res[0].id;

      let rolePermissionPayload: IInsertAdminRolePermissionPayload[] = [];

      for (const permission of permissions) {
        const rolePermission: IInsertAdminRolePermissionPayload = {
          read: permission.read || false,
          write: permission.write || false,
          update: permission.update || false,
          delete: permission.delete || false,
          role_id,
        };

        if (permission.module_id) {
          const checkModule = await adminPermissionModel.getSingleModule({
            id: permission.module_id,
          });

          if (!checkModule) {
            throw new CustomError(
              'Module not found.',
              this.StatusCode.HTTP_NOT_FOUND,
            );
          }
          rolePermission.module_id = permission.module_id;
        }
        if (permission.sub_module_id) {
          const checkSubModule = await adminPermissionModel.getSingleSubModule({
            id: permission.sub_module_id,
          });

          if (!checkSubModule) {
            throw new CustomError(
              'Sub-module not found.',
              this.StatusCode.HTTP_NOT_FOUND,
            );
          }

          rolePermission.sub_module_id = permission.sub_module_id;
        }

        rolePermissionPayload.push(rolePermission);
      }

      if (rolePermissionPayload.length) {
        await userAdminModel.insertRolePermission(rolePermissionPayload);
      }

      await this.insertAuditTrail({
        created_by: user_id,
        type: 'CREATE',
        source: 'Admin',
        details: `Created role: ${name}`,
        payload: req.body,
        trx,
      });

      return {
        success: true,
        code: this.StatusCode.HTTP_SUCCESSFUL,
        message: this.ResMsg.HTTP_SUCCESSFUL,
        data: { id: res[0].id },
      };
    });
  }

  // Get All Roles
  public async getAllRoles(req: Request) {
    const { filter, status, limit, skip } = req.query as IGetRolesFilterQuery;

    const userAdminModel = this.Model.userAdminModel();

    const data = await userAdminModel.getAllRoles({
      filter,
      ...(status !== undefined && { status: status === 'true' }),
      limit,
      skip,
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      data: data.data,
      total: data.total,
    };
  }

  // Get Single Role
  public async getSingleRole(req: Request) {
    const { id } = req.params;

    const userAdminModel = this.Model.userAdminModel();

    const role = await userAdminModel.checkRole({ id: Number(id) });

    if (!role) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: this.ResMsg.HTTP_NOT_FOUND,
      };
    }

    const permissions = await userAdminModel.getAllPermissionsOfSingleRole(
      Number(id),
    );

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      data: { ...role, permissions },
    };
  }

  // Update Role
  public async updateRole(req: Request) {
    return this.db.transaction(async (trx) => {
      const { id } = req.params;
      const { name, status, description, permissions } =
        req.body as IUpdateRoleReqBody;

      const userAdminModel = this.Model.userAdminModel(trx);

      const checkRole = await userAdminModel.checkRole({ id: Number(id) });
      if (!checkRole) {
        return {
          success: false,
          code: this.StatusCode.HTTP_NOT_FOUND,
          message: this.ResMsg.HTTP_NOT_FOUND,
        };
      }

      // If renaming, check for duplicate name
      if (name && name !== checkRole.role_name) {
        const existingRole = await userAdminModel.checkRole({ name });
        if (existingRole) {
          return {
            success: false,
            code: this.StatusCode.HTTP_CONFLICT,
            message: 'Role with this name already exists',
          };
        }
      }

      const updatePayload: IUpdateRoleReqBody = {};
      if (name !== undefined) updatePayload.name = name;
      if (status !== undefined) updatePayload.status = status;
      if (description !== undefined) updatePayload.description = description;

      if (Object.keys(updatePayload).length) {
        await userAdminModel.updateRole(updatePayload, Number(id));
      }

      if (permissions?.length) {
        await userAdminModel.deleteRolePermissions(Number(id));

        let rolePermissionPayload: IInsertAdminRolePermissionPayload[] = [];
        for (const permission of permissions) {
          const rolePermission: IInsertAdminRolePermissionPayload = {
            read: permission.read || false,
            write: permission.write || false,
            update: permission.update || false,
            delete: permission.delete || false,
            role_id: Number(id),
          };
          if (permission.module_id) {
            rolePermission.module_id = permission.module_id;
          }
          if (permission.sub_module_id) {
            rolePermission.sub_module_id = permission.sub_module_id;
          }
          rolePermissionPayload.push(rolePermission);
        }
        if (rolePermissionPayload.length) {
          await userAdminModel.insertRolePermission(rolePermissionPayload);
        }
      }

      await this.insertAuditTrail({
        created_by: req.admin.user_id,
        type: 'UPDATE',
        source: 'Admin',
        details: `Updated role ID: ${id}`,
        payload: req.body,
        trx,
      });

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.HTTP_OK,
      };
    });
  }

  // Delete Role
  public async deleteRole(req: Request) {
    const { id } = req.params;

    const userAdminModel = this.Model.userAdminModel();

    const checkRole = await userAdminModel.checkRole({ id: Number(id) });
    if (!checkRole) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: this.ResMsg.HTTP_NOT_FOUND,
      };
    }

    // Prevent deleting a main role
    if (checkRole.is_main_role) {
      return {
        success: false,
        code: this.StatusCode.HTTP_FORBIDDEN,
        message: 'Cannot delete a main role',
      };
    }

    await userAdminModel.deleteRolePermissions(Number(id));
    await userAdminModel.updateRole({ status: false }, Number(id));

    await this.insertAuditTrail({
      created_by: req.admin.user_id,
      type: 'DELETE',
      source: 'Admin',
      details: `Deactivated role ID: ${id} (${checkRole.role_name})`,
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
    };
  }

  // ========================
  // ADMIN SERVICES
  // ========================

  // Create Admin
  public async createAdmin(req: Request) {
    return this.db.transaction(async (trx) => {
      const { user_id } = req.admin;
      const { name, email, phone_number, password, role_id, two_fa } =
        req.body as ICreateAdminReqBody;

      const userAdminModel = this.Model.userAdminModel(trx);

      // Check role exists
      const checkRole = await userAdminModel.checkRole({ id: role_id });
      if (!checkRole) {
        return {
          success: false,
          code: this.StatusCode.HTTP_NOT_FOUND,
          message: 'Role not found',
        };
      }

      // Check duplicate email
      const checkEmail = await userAdminModel.checkUserAdmin({ email });
      if (checkEmail) {
        return {
          success: false,
          code: this.StatusCode.HTTP_CONFLICT,
          message: 'Admin with this email already exists',
        };
      }

      let username = Lib.generateUsername(name);
      let suffix = 1;

      while (await userAdminModel.getSingleAdmin({ username })) {
        username = `${username}${suffix}`;
        suffix += 1;
      }

      const password_hash = await Lib.hashValue(password);

      const payload: IAdminCreatePayload = {
        name,
        username,
        email,
        phone_number,
        password_hash,
        role_id,
        created_by: user_id,
        two_fa,
      };

      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length) {
        payload['photo'] = files[0].filename;
      }

      const res = await userAdminModel.createAdmin(payload);

      await this.insertAuditTrail({
        created_by: user_id,
        type: 'CREATE',
        source: 'Admin',
        details: `Created admin: ${name} (${email})`,
        payload: { name, email, phone_number, role_id },
        trx,
      });

      return {
        success: true,
        code: this.StatusCode.HTTP_SUCCESSFUL,
        message: this.ResMsg.HTTP_SUCCESSFUL,
        data: { id: res[0].id },
      };
    });
  }

  // Get All Admins
  public async getAllAdmins(req: Request) {
    const { filter, role_id, status, limit, skip } =
      req.query as IGetAdminsFilterQuery;

    const userAdminModel = this.Model.userAdminModel();

    const data = await userAdminModel.getAllAdmin(
      {
        filter,
        ...(role_id !== undefined && { role_id: Number(role_id) }),
        ...(status !== undefined && { status: status === 'true' }),
        ...(limit !== undefined && { limit: Number(limit) }),
        ...(skip !== undefined && { skip: Number(skip) }),
      },
      true,
    );

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      ...data,
    };
  }

  // Get Single Admin
  public async getSingleAdmin(req: Request) {
    const { id } = req.params;

    const userAdminModel = this.Model.userAdminModel();

    const data = await userAdminModel.getSingleAdmin({ id: Number(id) });

    if (!data) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: this.ResMsg.HTTP_NOT_FOUND,
      };
    }

    // Exclude password_hash from response
    const { password_hash, ...safeData } = data;

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      data: safeData,
    };
  }

  // Update Admin
  public async updateAdmin(req: Request) {
    return this.db.transaction(async (trx) => {
      const { id } = req.params;
      const { name, email, phone_number, role_id, status, two_fa } =
        req.body as IUpdateAdminReqBody;

      const userAdminModel = this.Model.userAdminModel(trx);

      const checkAdmin = await userAdminModel.getSingleAdmin({
        id: Number(id),
      });
      if (!checkAdmin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_NOT_FOUND,
          message: this.ResMsg.HTTP_NOT_FOUND,
        };
      }

      // Check role exists if updating
      if (role_id && role_id !== checkAdmin.role_id) {
        const checkRole = await userAdminModel.checkRole({ id: role_id });
        if (!checkRole) {
          return {
            success: false,
            code: this.StatusCode.HTTP_NOT_FOUND,
            message: 'Role not found',
          };
        }
      }

      // Check duplicate email
      if (email && email !== checkAdmin.email) {
        const checkEmail = await userAdminModel.checkUserAdmin({ email });
        if (checkEmail) {
          return {
            success: false,
            code: this.StatusCode.HTTP_CONFLICT,
            message: 'Admin with this email already exists',
          };
        }
      }

      const updatePayload: Record<string, any> = {};
      if (name !== undefined) updatePayload.name = name;
      if (email !== undefined) updatePayload.email = email;
      if (phone_number !== undefined) updatePayload.phone_number = phone_number;
      if (role_id !== undefined) updatePayload.role_id = role_id;
      if (status !== undefined) updatePayload.status = status;
      if (two_fa !== undefined) updatePayload.two_fa = two_fa;

      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length) {
        updatePayload['photo'] = files[0].filename;
      }

      await userAdminModel.updateUserAdmin(updatePayload, { id: Number(id) });

      await this.insertAuditTrail({
        created_by: req.admin.user_id,
        type: 'UPDATE',
        source: 'Admin',
        details: `Updated admin ID: ${id} (${checkAdmin.name})`,
        payload: updatePayload,
        trx,
      });

      // Delete old photo if a new one was uploaded
      if (checkAdmin.photo && updatePayload.photo) {
        await this.manageFile.deleteFromCloud([checkAdmin.photo]);
      }

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.HTTP_OK,
      };
    });
  }

  // Delete Admin
  public async deleteAdmin(req: Request) {
    const { id } = req.params;

    const userAdminModel = this.Model.userAdminModel();

    const checkAdmin = await userAdminModel.getSingleAdmin({ id: Number(id) });
    if (!checkAdmin) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: this.ResMsg.HTTP_NOT_FOUND,
      };
    }

    // Prevent deleting the main user
    if (checkAdmin.is_main_user) {
      return {
        success: false,
        code: this.StatusCode.HTTP_FORBIDDEN,
        message: 'Cannot delete the main admin user',
      };
    }

    await userAdminModel.updateUserAdmin({ status: false }, { id: Number(id) });

    await this.insertAuditTrail({
      created_by: req.admin.user_id,
      type: 'DELETE',
      source: 'Admin',
      details: `Deactivated admin ID: ${id} (${checkAdmin.name})`,
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
    };
  }
}
