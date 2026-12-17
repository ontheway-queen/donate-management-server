"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const schema_1 = __importDefault(require("../../utils/miscellaneous/schema"));
class AdminPermissionModel extends schema_1.default {
    db;
    constructor(db) {
        super();
        this.db = db;
    }
    /* ==========================================================
       2. MODULES CRUD
       ========================================================== */
    // Create Module
    async createModule(payload) {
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
    async getAllModules(filter) {
        const { id, key, filter: searchFilter, status, is_standalone, limit, skip, with_sub_modules, with_total, } = filter;
        const query = this.db('modules as m')
            .withSchema(this.ADMIN_SCHEMA)
            .where((qb) => {
            if (id !== undefined)
                qb.where('m.id', id);
            if (key !== undefined)
                qb.where('m.key', key);
            if (status !== undefined)
                qb.where('m.status', status);
            if (is_standalone !== undefined)
                qb.where('m.is_standalone', is_standalone);
            if (searchFilter) {
                qb.andWhere((sqb) => {
                    sqb
                        .whereILike('m.name', `%${searchFilter}%`)
                        .orWhereILike('m.key', `%${searchFilter}%`);
                });
            }
        });
        const data = await query
            .clone()
            .select('m.*')
            .orderBy('m.sort_order', 'asc')
            .orderBy('m.id', 'asc')
            .modify((qb) => {
            if (limit)
                qb.limit(limit);
            if (skip)
                qb.offset(skip);
        });
        let total = 0;
        if (with_total) {
            total = await query
                .clone()
                .count('m.id as total')
                .first()
                .then((res) => (res ? Number(res.total) : 0));
        }
        if (with_sub_modules && data.length) {
            const moduleIds = data.map((m) => m.id);
            const subModules = await this.db('sub_modules as sm')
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
    async getSingleModule(filter) {
        const res = await this.db('modules as m')
            .withSchema(this.ADMIN_SCHEMA)
            .select('m.*')
            .where((qb) => {
            if (filter.id !== undefined)
                qb.where('m.id', filter.id);
            if (filter.key !== undefined)
                qb.where('m.key', filter.key);
        })
            .first();
        if (!res)
            return null;
        const subModules = await this.db('sub_modules as sm')
            .withSchema(this.ADMIN_SCHEMA)
            .where('sm.module_id', res.id)
            .orderBy('sm.sort_order', 'asc')
            .orderBy('sm.id', 'asc');
        res.sub_modules = subModules;
        return res;
    }
    // Update Module
    async updateModule(payload, id) {
        return await this.db('modules')
            .withSchema(this.ADMIN_SCHEMA)
            .update(payload)
            .where({ id });
    }
    // Delete Module
    async deleteModule(id) {
        return await this.db('modules')
            .withSchema(this.ADMIN_SCHEMA)
            .delete()
            .where({ id });
    }
    /* ==========================================================
       3. SUB-MODULES CRUD
       ========================================================== */
    // Create Sub-Module
    async createSubModule(payload) {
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
    async getAllSubModules(filter) {
        const { id, module_id, key, filter: searchFilter, status, limit, skip, with_total, } = filter;
        const query = this.db('sub_modules as sm')
            .withSchema(this.ADMIN_SCHEMA)
            .leftJoin('modules as m', 'sm.module_id', 'm.id')
            .where((qb) => {
            if (id !== undefined)
                qb.where('sm.id', id);
            if (module_id !== undefined)
                qb.where('sm.module_id', module_id);
            if (key !== undefined)
                qb.where('sm.key', key);
            if (status !== undefined)
                qb.where('sm.status', status);
            if (searchFilter) {
                qb.andWhere((sqb) => {
                    sqb
                        .whereILike('sm.name', `%${searchFilter}%`)
                        .orWhereILike('sm.key', `%${searchFilter}%`);
                });
            }
        });
        const data = await query
            .clone()
            .select('sm.*', 'm.name as module_name', 'm.key as module_key')
            .orderBy('sm.module_id', 'asc')
            .orderBy('sm.sort_order', 'asc')
            .orderBy('sm.id', 'asc')
            .modify((qb) => {
            if (limit)
                qb.limit(limit);
            if (skip)
                qb.offset(skip);
        });
        let total = 0;
        if (with_total) {
            total = await query
                .clone()
                .count('sm.id as total')
                .first()
                .then((res) => (res ? Number(res.total) : 0));
        }
        return { data, total };
    }
    // Get Single Sub-Module
    async getSingleSubModule(filter) {
        return await this.db('sub_modules as sm')
            .withSchema(this.ADMIN_SCHEMA)
            .select('sm.*', 'm.name as module_name', 'm.key as module_key')
            .leftJoin('modules as m', 'sm.module_id', 'm.id')
            .where((qb) => {
            if (filter.id !== undefined)
                qb.where('sm.id', filter.id);
            if (filter.key !== undefined)
                qb.where('sm.key', filter.key);
            if (filter.module_id !== undefined)
                qb.where('sm.module_id', filter.module_id);
        })
            .first();
    }
    // Update Sub-Module
    async updateSubModule(payload, id) {
        return await this.db('sub_modules')
            .withSchema(this.ADMIN_SCHEMA)
            .update(payload)
            .where({ id });
    }
    // Delete Sub-Module
    async deleteSubModule(id) {
        return await this.db('sub_modules')
            .withSchema(this.ADMIN_SCHEMA)
            .delete()
            .where({ id });
    }
}
exports.default = AdminPermissionModel;
