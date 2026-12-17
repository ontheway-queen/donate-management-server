"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../../database/schema");
class AdminPermissionModel {
    db;
    constructor(db) {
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
        return await this.db.insert(schema_1.modules).values(dataToInsert).returning({
            id: schema_1.modules.id,
            name: schema_1.modules.name,
            key: schema_1.modules.key,
            icon: schema_1.modules.icon,
            sort_order: schema_1.modules.sort_order,
            is_standalone: schema_1.modules.is_standalone,
            status: schema_1.modules.status,
            created_at: schema_1.modules.created_at,
            route_path: schema_1.modules.route_path,
        });
    }
    // Get All Modules
    async getAllModules(filter) {
        const { id, key, filter: searchFilter, status, is_standalone, limit, skip, with_sub_modules, with_total, } = filter;
        const conditions = [];
        if (id !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.id, id));
        if (key !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.key, key));
        if (status !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.status, status));
        if (is_standalone !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.is_standalone, is_standalone));
        }
        if (searchFilter) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.modules.name, `%${searchFilter}%`), (0, drizzle_orm_1.ilike)(schema_1.modules.key, `%${searchFilter}%`)));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const baseQuery = this.db
            .select()
            .from(schema_1.modules)
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.asc)(schema_1.modules.sort_order), (0, drizzle_orm_1.asc)(schema_1.modules.id))
            .$dynamic();
        if (limit)
            baseQuery.limit(limit);
        if (skip)
            baseQuery.offset(skip);
        const data = (await baseQuery);
        let total = 0;
        if (with_total) {
            const [totalRow] = await this.db
                .select({ total: (0, drizzle_orm_1.count)(schema_1.modules.id) })
                .from(schema_1.modules)
                .where(whereClause);
            total = totalRow ? Number(totalRow.total) : 0;
        }
        if (with_sub_modules && data.length) {
            const moduleIds = data.map((m) => m.id);
            const subModuleRows = (await this.db
                .select()
                .from(schema_1.subModules)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.inArray)(schema_1.subModules.module_id, moduleIds), (0, drizzle_orm_1.eq)(schema_1.subModules.status, true)))
                .orderBy((0, drizzle_orm_1.asc)(schema_1.subModules.sort_order), (0, drizzle_orm_1.asc)(schema_1.subModules.id)));
            data.forEach((mod) => {
                mod.sub_modules = subModuleRows.filter((sm) => sm.module_id === mod.id);
            });
        }
        return { data, total };
    }
    // Get Single Module
    async getSingleModule(filter) {
        const conditions = [];
        if (filter.id !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.id, filter.id));
        if (filter.key !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.modules.key, filter.key));
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const [res] = (await this.db
            .select()
            .from(schema_1.modules)
            .where(whereClause)
            .limit(1));
        if (!res)
            return null;
        const subModuleRows = (await this.db
            .select()
            .from(schema_1.subModules)
            .where((0, drizzle_orm_1.eq)(schema_1.subModules.module_id, res.id))
            .orderBy((0, drizzle_orm_1.asc)(schema_1.subModules.sort_order), (0, drizzle_orm_1.asc)(schema_1.subModules.id)));
        res.sub_modules = subModuleRows;
        return res;
    }
    // Update Module
    async updateModule(payload, id) {
        return await this.db
            .update(schema_1.modules)
            .set(payload)
            .where((0, drizzle_orm_1.eq)(schema_1.modules.id, id));
    }
    // Delete Module
    async deleteModule(id) {
        return await this.db.delete(schema_1.modules).where((0, drizzle_orm_1.eq)(schema_1.modules.id, id));
    }
    /* ==========================================================
       3. SUB-MODULES CRUD
       ========================================================== */
    // Create Sub-Module
    async createSubModule(payload) {
        return await this.db.insert(schema_1.subModules).values(payload).returning({
            id: schema_1.subModules.id,
            module_id: schema_1.subModules.module_id,
            name: schema_1.subModules.name,
            key: schema_1.subModules.key,
            icon: schema_1.subModules.icon,
            route_path: schema_1.subModules.route_path,
            sort_order: schema_1.subModules.sort_order,
            status: schema_1.subModules.status,
            created_at: schema_1.subModules.created_at,
        });
    }
    // Get All Sub-Modules
    async getAllSubModules(filter) {
        const { id, module_id, key, filter: searchFilter, status, limit, skip, with_total, } = filter;
        const conditions = [];
        if (id !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.id, id));
        if (module_id !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.module_id, module_id));
        }
        if (key !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.key, key));
        if (status !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.status, status));
        if (searchFilter) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.subModules.name, `%${searchFilter}%`), (0, drizzle_orm_1.ilike)(schema_1.subModules.key, `%${searchFilter}%`)));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const baseQuery = this.db
            .select({
            id: schema_1.subModules.id,
            module_id: schema_1.subModules.module_id,
            name: schema_1.subModules.name,
            key: schema_1.subModules.key,
            route_path: schema_1.subModules.route_path,
            sort_order: schema_1.subModules.sort_order,
            status: schema_1.subModules.status,
            icon: schema_1.subModules.icon,
            created_at: schema_1.subModules.created_at,
            module_name: schema_1.modules.name,
            module_key: schema_1.modules.key,
        })
            .from(schema_1.subModules)
            .leftJoin(schema_1.modules, (0, drizzle_orm_1.eq)(schema_1.subModules.module_id, schema_1.modules.id))
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.asc)(schema_1.subModules.module_id), (0, drizzle_orm_1.asc)(schema_1.subModules.sort_order), (0, drizzle_orm_1.asc)(schema_1.subModules.id))
            .$dynamic();
        if (limit)
            baseQuery.limit(limit);
        if (skip)
            baseQuery.offset(skip);
        const data = (await baseQuery);
        let total = 0;
        if (with_total) {
            const [totalRow] = await this.db
                .select({ total: (0, drizzle_orm_1.count)(schema_1.subModules.id) })
                .from(schema_1.subModules)
                .leftJoin(schema_1.modules, (0, drizzle_orm_1.eq)(schema_1.subModules.module_id, schema_1.modules.id))
                .where(whereClause);
            total = totalRow ? Number(totalRow.total) : 0;
        }
        return { data, total };
    }
    // Get Single Sub-Module
    async getSingleSubModule(filter) {
        const conditions = [];
        if (filter.id !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.id, filter.id));
        if (filter.key !== undefined)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.key, filter.key));
        if (filter.module_id !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.subModules.module_id, filter.module_id));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const [row] = (await this.db
            .select({
            id: schema_1.subModules.id,
            module_id: schema_1.subModules.module_id,
            name: schema_1.subModules.name,
            key: schema_1.subModules.key,
            route_path: schema_1.subModules.route_path,
            sort_order: schema_1.subModules.sort_order,
            status: schema_1.subModules.status,
            icon: schema_1.subModules.icon,
            created_at: schema_1.subModules.created_at,
            module_name: schema_1.modules.name,
            module_key: schema_1.modules.key,
        })
            .from(schema_1.subModules)
            .leftJoin(schema_1.modules, (0, drizzle_orm_1.eq)(schema_1.subModules.module_id, schema_1.modules.id))
            .where(whereClause)
            .limit(1));
        return row || null;
    }
    // Update Sub-Module
    async updateSubModule(payload, id) {
        return await this.db
            .update(schema_1.subModules)
            .set(payload)
            .where((0, drizzle_orm_1.eq)(schema_1.subModules.id, id));
    }
    // Delete Sub-Module
    async deleteSubModule(id) {
        return await this.db.delete(schema_1.subModules).where((0, drizzle_orm_1.eq)(schema_1.subModules.id, id));
    }
}
exports.default = AdminPermissionModel;
