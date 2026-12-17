import { TDB } from '../../utils/common/commonTypes';
import Schema from '../../utils/miscellaneous/schema';
import {
  IAdminModuleData,
  IAdminSubModuleData,
  ICreateAdminModulePayload,
  ICreateAdminSubModulePayload,
  IGetAdminModuleFilterQuery,
  IGetAdminSubModuleFilterQuery,
  IUpdateAdminModulePayload,
  IUpdateAdminSubModulePayload,
} from '../../utils/modelTypes/adminModelTypes/adminPermissionModel.types';

export default class AdminPermissionModel extends Schema {
  private db: TDB;

  constructor(db: TDB) {
    super();
    this.db = db;
  }

  /* ==========================================================
     2. MODULES CRUD
     ========================================================== */

  // Create Module
  public async createModule(payload: ICreateAdminModulePayload) {
    const dataToInsert = {
      ...payload,
      created_at: payload.created_at || new Date(),
    };

    return await this.db('modules')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(dataToInsert, [
        'id',
        'name',
        'key',
        'icon',
        'sort_order',
        'is_standalone',
        'status',
        'created_at',
        'route_path',
      ]);
  }

  // Get All Modules
  public async getAllModules(
    filter: IGetAdminModuleFilterQuery,
  ): Promise<{ data: IAdminModuleData[]; total: number }> {
    const {
      id,
      key,
      filter: searchFilter,
      status,
      is_standalone,
      limit,
      skip,
      with_sub_modules,
      with_total,
    } = filter;

    const query = this.db('modules as m')
      .withSchema(this.ADMIN_SCHEMA)
      .where((qb: any) => {
        if (id !== undefined) qb.where('m.id', id);
        if (key !== undefined) qb.where('m.key', key);
        if (status !== undefined) qb.where('m.status', status);
        if (is_standalone !== undefined)
          qb.where('m.is_standalone', is_standalone);
        if (searchFilter) {
          qb.andWhere((sqb: any) => {
            sqb
              .whereILike('m.name', `%${searchFilter}%`)
              .orWhereILike('m.key', `%${searchFilter}%`);
          });
        }
      });

    const data: IAdminModuleData[] = await query
      .clone()
      .select('m.*')
      .orderBy('m.sort_order', 'asc')
      .orderBy('m.id', 'asc')
      .modify((qb: any) => {
        if (limit) qb.limit(limit);
        if (skip) qb.offset(skip);
      });

    let total = 0;
    if (with_total) {
      total = await query
        .clone()
        .count('m.id as total')
        .first()
        .then((res: any) => (res ? Number(res.total) : 0));
    }

    if (with_sub_modules && data.length) {
      const moduleIds = data.map((m) => m.id);
      const subModules: IAdminSubModuleData[] = await this.db(
        'sub_modules as sm',
      )
        .withSchema(this.ADMIN_SCHEMA)
        .whereIn('sm.module_id', moduleIds)
        .where('sm.status', true)
        .orderBy('sm.sort_order', 'asc')
        .orderBy('sm.id', 'asc');

      data.forEach((mod) => {
        mod.sub_modules = subModules.filter((sm) => sm.module_id === mod.id);
      });
    }

    return { data, total };
  }

  // Get Single Module
  public async getSingleModule(filter: {
    id?: number;
    key?: string;
  }): Promise<IAdminModuleData | null> {
    const res = await this.db('modules as m')
      .withSchema(this.ADMIN_SCHEMA)
      .select('m.*')
      .where((qb: any) => {
        if (filter.id !== undefined) qb.where('m.id', filter.id);
        if (filter.key !== undefined) qb.where('m.key', filter.key);
      })
      .first();

    if (!res) return null;

    const subModules: IAdminSubModuleData[] = await this.db('sub_modules as sm')
      .withSchema(this.ADMIN_SCHEMA)
      .where('sm.module_id', res.id)
      .orderBy('sm.sort_order', 'asc')
      .orderBy('sm.id', 'asc');

    res.sub_modules = subModules;
    return res;
  }

  // Update Module
  public async updateModule(payload: IUpdateAdminModulePayload, id: number) {
    return await this.db('modules')
      .withSchema(this.ADMIN_SCHEMA)
      .update(payload)
      .where({ id });
  }

  // Delete Module
  public async deleteModule(id: number) {
    return await this.db('modules')
      .withSchema(this.ADMIN_SCHEMA)
      .delete()
      .where({ id });
  }

  /* ==========================================================
     3. SUB-MODULES CRUD
     ========================================================== */

  // Create Sub-Module
  public async createSubModule(payload: ICreateAdminSubModulePayload) {
    return await this.db('sub_modules')
      .withSchema(this.ADMIN_SCHEMA)
      .insert(payload, [
        'id',
        'module_id',
        'name',
        'key',
        'icon',
        'route_path',
        'sort_order',
        'status',
        'created_at',
      ]);
  }

  // Get All Sub-Modules
  public async getAllSubModules(
    filter: IGetAdminSubModuleFilterQuery,
  ): Promise<{ data: IAdminSubModuleData[]; total: number }> {
    const {
      id,
      module_id,
      key,
      filter: searchFilter,
      status,
      limit,
      skip,
      with_total,
    } = filter;

    const query = this.db('sub_modules as sm')
      .withSchema(this.ADMIN_SCHEMA)
      .leftJoin('modules as m', 'sm.module_id', 'm.id')
      .where((qb: any) => {
        if (id !== undefined) qb.where('sm.id', id);
        if (module_id !== undefined) qb.where('sm.module_id', module_id);
        if (key !== undefined) qb.where('sm.key', key);
        if (status !== undefined) qb.where('sm.status', status);
        if (searchFilter) {
          qb.andWhere((sqb: any) => {
            sqb
              .whereILike('sm.name', `%${searchFilter}%`)
              .orWhereILike('sm.key', `%${searchFilter}%`);
          });
        }
      });

    const data: IAdminSubModuleData[] = await query
      .clone()
      .select('sm.*', 'm.name as module_name', 'm.key as module_key')
      .orderBy('sm.module_id', 'asc')
      .orderBy('sm.sort_order', 'asc')
      .orderBy('sm.id', 'asc')
      .modify((qb: any) => {
        if (limit) qb.limit(limit);
        if (skip) qb.offset(skip);
      });

    let total = 0;
    if (with_total) {
      total = await query
        .clone()
        .count('sm.id as total')
        .first()
        .then((res: any) => (res ? Number(res.total) : 0));
    }

    return { data, total };
  }

  // Get Single Sub-Module
  public async getSingleSubModule(filter: {
    id?: number;
    key?: string;
    module_id?: number;
  }): Promise<IAdminSubModuleData | null> {
    return await this.db('sub_modules as sm')
      .withSchema(this.ADMIN_SCHEMA)
      .select('sm.*', 'm.name as module_name', 'm.key as module_key')
      .leftJoin('modules as m', 'sm.module_id', 'm.id')
      .where((qb: any) => {
        if (filter.id !== undefined) qb.where('sm.id', filter.id);
        if (filter.key !== undefined) qb.where('sm.key', filter.key);
        if (filter.module_id !== undefined)
          qb.where('sm.module_id', filter.module_id);
      })
      .first();
  }

  // Update Sub-Module
  public async updateSubModule(
    payload: IUpdateAdminSubModulePayload,
    id: number,
  ) {
    return await this.db('sub_modules')
      .withSchema(this.ADMIN_SCHEMA)
      .update(payload)
      .where({ id });
  }

  // Delete Sub-Module
  public async deleteSubModule(id: number) {
    return await this.db('sub_modules')
      .withSchema(this.ADMIN_SCHEMA)
      .delete()
      .where({ id });
  }
}
