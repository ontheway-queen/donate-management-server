import { TDB } from '../../utils/common/commonTypes';
import { DATA_LIMIT } from '../../utils/constants/projectConstants';
import Schema from '../../utils/miscellaneous/schema';
import {
  IAdminCreatePayload,
  ICheckAdminRolePayload,
  ICheckUserAdmin,
  ICreateAdminAuditTrailPayload,
  ICreateAdminRolePayload,
  IGetAdminAuditTrailQuery,
  IGetAdminData,
  IGetAdminListFilterQuery,
  IGetAdminRoleListData,
  IGetAdminRoleListQuery,
  IGetAllPermissionsOfRoleData,
  IGetSingleAdminData,
  IGetSingleAdminQuery,
  IInsertAdminRolePermissionPayload,
  IUpdateAdminPayload,
  IUpdateAdminRolePayload,
} from '../../utils/modelTypes/adminModelTypes/userAdminModel.types';

export default class UserAdminModel extends Schema {
  private db: TDB;

  constructor(db: TDB) {
    super();
    this.db = db;
  }

  public async createAdmin(payload: IAdminCreatePayload) {
    return await this.db('user_admin')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(payload, 'id');
  }

  public async getAllAdmin(
    query: IGetAdminListFilterQuery,
    is_total: boolean = false,
  ): Promise<{ data: IGetAdminData[]; total: number }> {
    const data = this.db('user_admin as ua')
      .withSchema(this.ADMIN_SCHEMA)
      .select(
        'ua.id',
        'ua.username',
        'ua.name',
        'ua.email',
        'ua.phone_number',
        'ua.photo',
        'ua.role_id',
        'ua.is_main_user',
        'rl.name as role_name',
        'ua.status',
        'ua.socket_id',
      )
      .leftJoin('roles as rl', 'rl.id', 'ua.role_id')
      .where((qb) => {
        if (query.filter) {
          qb.where((qbc) => {
            qbc.where('ua.name', 'ilike', `%${query.filter}%`);
            qbc.orWhere('ua.username', query.filter);
            qbc.orWhere('ua.email', query.filter);
            qbc.orWhere('ua.phone_number', query.filter);
          });
        }
        if (query.role_id) {
          qb.andWhere('ua.role_id', query.role_id);
        }
        if (query.status !== undefined) {
          qb.andWhere('ua.status', query.status);
        }
      })
      .orderBy('ua.id', 'desc');

    if (query.limit) {
      data.limit(query.limit);
    }
    if (query.skip) {
      data.offset(query.skip);
    }

    let total: any[] = [];

    if (is_total) {
      total = await this.db('user_admin as ua')
        .withSchema(this.ADMIN_SCHEMA)
        .count('ua.id as total')
        .join('roles as rl', 'rl.id', 'ua.role_id')
        .where((qb) => {
          if (query.filter) {
            qb.where((qbc) => {
              qbc.where('ua.name', 'ilike', `%${query.filter}%`);
              qbc.orWhere('ua.username', query.filter);
              qbc.orWhere('ua.email', query.filter);
              qbc.orWhere('ua.phone_number', query.filter);
            });
          }
          if (query.role_id) {
            qb.andWhere('ua.role_id', query.role_id);
          }
          if (query.status !== undefined) {
            qb.andWhere('ua.status', query.status);
          }
        });
    }

    return {
      data: await data,
      total: (total as any[])[0]?.total || 0,
    };
  }

  public async getAdminSocketId(query: IGetAdminListFilterQuery) {
    return await this.db('user_admin as ua')
      .withSchema(this.ADMIN_SCHEMA)
      .pluck('ua.socket_id')
      .where((qb) => {
        if (query.filter) {
          qb.where((qbc) => {
            qbc.where('ua.name', 'ilike', `%${query.filter}%`);
            qbc.orWhere('ua.username', query.filter);
            qbc.orWhere('ua.email', query.filter);
            qbc.orWhere('ua.phone_number', query.filter);
          });
        }
        if (query.role_id) {
          qb.andWhere('ua.role_id', query.role_id);
        }
        if (query.status !== undefined) {
          qb.andWhere('ua.status', query.status);
        }
      })
      .whereNotNull('ua.socket_id');
  }

  public async getSingleAdmin(
    payload: IGetSingleAdminQuery,
  ): Promise<IGetSingleAdminData | null> {
    return await this.db('user_admin as ua')
      .select(
        'ua.*',
        'rl.name as role',
        'rl.id as role_id',
        'ua2.name as created_by_name',
      )
      .withSchema(this.ADMIN_SCHEMA)
      .leftJoin('roles as rl', 'rl.id', 'ua.role_id')
      .leftJoin('user_admin as ua2', 'ua2.id', 'ua.created_by')
      .where((qb) => {
        if (payload.id) {
          qb.andWhere('ua.id', payload.id);
        }
        if (payload.status !== undefined) {
          qb.andWhere('ua.status', payload.status);
        }
        if (payload.username) {
          qb.andWhere('ua.username', payload.username);
        }
      })
      .first();
  }

  public async checkUserAdmin({
    email,
    id,
    username,
    user_or_email,
  }: {
    id?: number;
    email?: string;
    username?: string;
    user_or_email?: string;
  }): Promise<ICheckUserAdmin | null> {
    return await this.db('user_admin as ua')
      .select(
        'ua.id',
        'ua.username',
        'ua.name',
        'ua.phone_number',
        'ua.role_id',
        'ua.password_hash',
        'ua.photo',
        'ua.email',
        'ua.status',
        'ua.is_main_user',
        'ua.two_fa',
        'ua.create_date',
      )
      .withSchema(this.ADMIN_SCHEMA)
      .andWhere((qb) => {
        if (email) {
          qb.orWhere('ua.email', email);
        }
        if (username) {
          qb.orWhere('ua.username', username);
        }
        if (id) {
          qb.andWhere('ua.id', id);
        }
        if (user_or_email) {
          qb.andWhere((qqb) => {
            qqb
              .where('ua.username', user_or_email)
              .orWhere('ua.email', user_or_email);
          });
        }
      })
      .first();
  }

  public async updateUserAdmin(
    payload: IUpdateAdminPayload,
    where: { id: number },
  ) {
    return await this.db('user_admin')
      .withSchema(this.ADMIN_SCHEMA)
      .update(payload)
      .where('id', where.id);
  }

  // Create role
  public async createRole(
    payload: ICreateAdminRolePayload,
  ): Promise<{ id: number }[]> {
    return await this.db('roles')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(payload, 'id');
  }

  // Get all roles
  public async getAllRoles(
    payload: IGetAdminRoleListQuery,
  ): Promise<{ data: IGetAdminRoleListData[]; total: number }> {
    const data = await this.db('roles AS r')
      .withSchema(this.ADMIN_SCHEMA)
      .select(
        'r.id',
        'r.name',
        'r.status',
        'r.is_main_role',
        'r.create_date',
        'r.created_by',
        'ua.name as created_by_name',
      )
      .leftJoin('user_admin AS ua', 'ua.id', 'r.created_by')
      .where((qb) => {
        if (payload.filter) {
          qb.andWhere('r.name', 'ilike', `%${payload.filter}%`);
        }
        if (payload.status !== undefined) {
          qb.andWhere('r.status', payload.status);
        }
      })
      .limit(Number(payload.limit) || DATA_LIMIT)
      .offset(Number(payload.skip) || 0)
      .orderBy('r.name', 'asc');

    const total = await this.db('roles AS r')
      .withSchema(this.ADMIN_SCHEMA)
      .count('r.id as total')
      .leftJoin('user_admin AS ua', 'ua.id', 'r.created_by')
      .where((qb) => {
        if (payload.filter) {
          qb.andWhere('r.name', 'ilike', `%${payload.filter}%`);
        }
        if (payload.status !== undefined) {
          qb.andWhere('r.status', payload.status);
        }
      });

    return {
      data,
      total: (total as any[])[0].total,
    };
  }

  // Check Role
  public async checkRole(
    payload: ICheckAdminRolePayload,
  ): Promise<IGetAdminRoleListData | null> {
    return await this.db('roles AS r')
      .withSchema(this.ADMIN_SCHEMA)
      .select(
        'r.id',
        'r.name AS role_name',
        'r.status',
        'r.is_main_role',
        'r.create_date',
        'r.created_by',
        'ua.name as created_by_name',
      )
      .leftJoin('user_admin AS ua', 'ua.id', 'r.created_by')
      .where((qb) => {
        if (payload.name) {
          qb.andWhere('r.name', payload.name);
        }
        if (payload.id) {
          qb.andWhere('r.id', payload.id);
        }
      })
      .first();
  }

  // update role
  public async updateRole(payload: IUpdateAdminRolePayload, id: number) {
    return await this.db('roles')
      .withSchema(this.ADMIN_SCHEMA)
      .update(payload)
      .where({ id });
  }

  // Get single role with permissions
  public async getAllPermissionsOfSingleRole(
    id: number,
  ): Promise<IGetAllPermissionsOfRoleData[]> {
    return await this.db('role_permissions AS rp')
      .withSchema(this.ADMIN_SCHEMA)
      .select(
        'rp.role_id',
        'rp.module_id',
        'rp.sub_module_id',
        'm.name as module_name',
        'm.key as module_key',
        'm.icon as module_icon',
        'm.is_standalone as module_is_standalone',
        'm.route_path as module_route_path',
        'sm.name as sub_module_name',
        'sm.key as sub_module_key',
        'sm.icon as sub_module_icon',
        'sm.route_path as sub_module_route_path',
        'rp.read',
        'rp.write',
        'rp.update',
        'rp.delete',
      )
      .leftJoin('modules as m', 'rp.module_id', 'm.id')
      .leftJoin('sub_modules as sm', 'rp.sub_module_id', 'sm.id')
      .where('rp.role_id', id)
      .orderBy('rp.module_id', 'asc')
      .orderBy('rp.sub_module_id', 'asc');
  }

  public async checkRolePermission({
    permission_id,
    role_id,
  }: {
    role_id: number;
    permission_id: number;
  }): Promise<{
    id: number;
    read: boolean;
    write: boolean;
    update: boolean;
    delete: true;
  } | null> {
    return await this.db('role_permissions AS rp')
      .withSchema(this.ADMIN_SCHEMA)
      .select(
        'rp.role_id',
        'rp.module_id',
        'rp.sub_module_id',
        'rp.read',
        'rp.write',
        'rp.update',
        'rp.delete',
      )
      .andWhere('rp.role_id', role_id)
      .andWhere('rp.module_id', permission_id)
      .first();
  }

  // insert roles permissions
  public async insertRolePermission(
    payload: IInsertAdminRolePermissionPayload[],
  ) {
    return await this.db('role_permissions')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(payload);
  }

  // Delete Role permissions
  public async deleteRolePermissions(role_id: number) {
    return await this.db('role_permissions')
      .withSchema(this.ADMIN_SCHEMA)
      .delete()
      .where('role_id', role_id);
  }

  // update role permission
  public async updateRolePermission(
    payload: {
      write: boolean;
      update: boolean;
      delete: boolean;
      read: boolean;
    },
    permission_id: number,
    role_id: number,
  ) {
    return await this.db('role_permissions')
      .withSchema(this.ADMIN_SCHEMA)
      .update(payload)
      .andWhere('role_id', role_id)
      .andWhere('permission_id', permission_id);
  }

  //create audit
  public async createAudit(payload: ICreateAdminAuditTrailPayload) {
    return await this.db('audit_trail')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(payload);
  }

  //get audit
  public async getAudit(
    payload: IGetAdminAuditTrailQuery,
    need_total: boolean = false,
  ) {
    const data = await this.db('audit_trail as at')
      .withSchema(this.DBO_SCHEMA)
      .select(
        'at.id',
        'ad.name as created_by',
        'at.type',
        'at.details',
        'at.created_at',
      )
      .leftJoin('user_admin as ad', 'ad.id', 'at.created_by')
      .andWhere((qb) => {
        if (payload.created_by) {
          qb.andWhere('at.created_by', payload.created_by);
        }
        if (payload.type) {
          qb.andWhere('at.type', payload.type);
        }
        if (payload.from_date && payload.to_date) {
          qb.andWhereBetween('at.created_at', [
            payload.from_date,
            payload.to_date,
          ]);
        }
      })
      .limit(payload.limit || 100)
      .offset(payload.skip || 0)
      .orderBy('at.id', 'desc');

    const total = await this.db('audit_trail as at')
      .withSchema(this.DBO_SCHEMA)
      .count('at.id as total')
      .andWhere((qb) => {
        if (payload.created_by) {
          qb.andWhere('at.created_by', payload.created_by);
        }
        if (payload.type) {
          qb.andWhere('at.type', payload.type);
        }
        if (payload.from_date && payload.to_date) {
          qb.andWhereBetween('at.created_at', [
            payload.from_date,
            payload.to_date,
          ]);
        }
      });

    return {
      data,
      total: total[0]?.total,
    };
  }
}
