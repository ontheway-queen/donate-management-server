"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const pg_core_1 = require("drizzle-orm/pg-core");
const schema_1 = require("../../database/schema");
const projectConstants_1 = require("../../utils/constants/projectConstants");
class UserAdminModel {
    db;
    constructor(db) {
        this.db = db;
    }
    async createAdmin(payload) {
        return await this.db
            .insert(schema_1.userAdmin)
            .values(payload)
            .returning({ id: schema_1.userAdmin.id });
    }
    async getAllAdmin(query, is_total = false) {
        const conditions = [];
        if (query.filter) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.userAdmin.name, `%${query.filter}%`), (0, drizzle_orm_1.eq)(schema_1.userAdmin.username, query.filter), (0, drizzle_orm_1.eq)(schema_1.userAdmin.email, query.filter), (0, drizzle_orm_1.eq)(schema_1.userAdmin.phone_number, query.filter)));
        }
        if (query.role_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.role_id, query.role_id));
        if (query.status !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.status, query.status));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const baseQuery = this.db
            .select({
            id: schema_1.userAdmin.id,
            username: schema_1.userAdmin.username,
            name: schema_1.userAdmin.name,
            email: schema_1.userAdmin.email,
            phone_number: schema_1.userAdmin.phone_number,
            photo: schema_1.userAdmin.photo,
            role_id: schema_1.userAdmin.role_id,
            is_main_user: schema_1.userAdmin.is_main_user,
            role_name: schema_1.roles.name,
            status: schema_1.userAdmin.status,
            socket_id: schema_1.userAdmin.socket_id,
        })
            .from(schema_1.userAdmin)
            .leftJoin(schema_1.roles, (0, drizzle_orm_1.eq)(schema_1.roles.id, schema_1.userAdmin.role_id))
            .where(whereClause)
            .orderBy((0, drizzle_orm_1.desc)(schema_1.userAdmin.id))
            .$dynamic();
        if (query.limit)
            baseQuery.limit(query.limit);
        if (query.skip)
            baseQuery.offset(query.skip);
        const data = (await baseQuery);
        let totalCount = 0;
        if (is_total) {
            const [totalRow] = await this.db
                .select({ total: (0, drizzle_orm_1.count)(schema_1.userAdmin.id) })
                .from(schema_1.userAdmin)
                .innerJoin(schema_1.roles, (0, drizzle_orm_1.eq)(schema_1.roles.id, schema_1.userAdmin.role_id))
                .where(whereClause);
            totalCount = totalRow ? Number(totalRow.total) : 0;
        }
        return {
            data,
            total: totalCount,
        };
    }
    async getAdminSocketId(query) {
        const conditions = [(0, drizzle_orm_1.isNotNull)(schema_1.userAdmin.socket_id)];
        if (query.filter) {
            conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(schema_1.userAdmin.name, `%${query.filter}%`), (0, drizzle_orm_1.eq)(schema_1.userAdmin.username, query.filter), (0, drizzle_orm_1.eq)(schema_1.userAdmin.email, query.filter), (0, drizzle_orm_1.eq)(schema_1.userAdmin.phone_number, query.filter)));
        }
        if (query.role_id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.role_id, query.role_id));
        if (query.status !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.status, query.status));
        }
        const rows = await this.db
            .select({ socket_id: schema_1.userAdmin.socket_id })
            .from(schema_1.userAdmin)
            .where((0, drizzle_orm_1.and)(...conditions));
        return rows.map((r) => r.socket_id);
    }
    async getSingleAdmin(payload) {
        const ua2 = (0, pg_core_1.alias)(schema_1.userAdmin, 'ua2');
        const conditions = [];
        if (payload.id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.id, payload.id));
        if (payload.status !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.status, payload.status));
        }
        if (payload.username) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.username, payload.username));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const [row] = await this.db
            .select({
            id: schema_1.userAdmin.id,
            username: schema_1.userAdmin.username,
            name: schema_1.userAdmin.name,
            email: schema_1.userAdmin.email,
            password_hash: schema_1.userAdmin.password_hash,
            phone_number: schema_1.userAdmin.phone_number,
            photo: schema_1.userAdmin.photo,
            role_id: schema_1.roles.id,
            status: schema_1.userAdmin.status,
            created_by: schema_1.userAdmin.created_by,
            create_date: schema_1.userAdmin.create_date,
            is_main_user: schema_1.userAdmin.is_main_user,
            socket_id: schema_1.userAdmin.socket_id,
            two_fa: schema_1.userAdmin.two_fa,
            is_online: schema_1.userAdmin.is_online,
            role: schema_1.roles.name,
            created_by_name: ua2.name,
        })
            .from(schema_1.userAdmin)
            .leftJoin(schema_1.roles, (0, drizzle_orm_1.eq)(schema_1.roles.id, schema_1.userAdmin.role_id))
            .leftJoin(ua2, (0, drizzle_orm_1.eq)(ua2.id, schema_1.userAdmin.created_by))
            .where(whereClause)
            .limit(1);
        return row || null;
    }
    async checkUserAdmin({ email, id, username, user_or_email, }) {
        const orConditions = [];
        if (email)
            orConditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.email, email));
        if (username)
            orConditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.username, username));
        const andConditions = [];
        if (orConditions.length > 0)
            andConditions.push((0, drizzle_orm_1.or)(...orConditions));
        if (id)
            andConditions.push((0, drizzle_orm_1.eq)(schema_1.userAdmin.id, id));
        if (user_or_email) {
            andConditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(schema_1.userAdmin.username, user_or_email), (0, drizzle_orm_1.eq)(schema_1.userAdmin.email, user_or_email)));
        }
        const whereClause = andConditions.length > 0 ? (0, drizzle_orm_1.and)(...andConditions) : undefined;
        const [row] = await this.db
            .select({
            id: schema_1.userAdmin.id,
            username: schema_1.userAdmin.username,
            name: schema_1.userAdmin.name,
            phone_number: schema_1.userAdmin.phone_number,
            role_id: schema_1.userAdmin.role_id,
            password_hash: schema_1.userAdmin.password_hash,
            photo: schema_1.userAdmin.photo,
            email: schema_1.userAdmin.email,
            status: schema_1.userAdmin.status,
            is_main_user: schema_1.userAdmin.is_main_user,
            two_fa: schema_1.userAdmin.two_fa,
            create_date: schema_1.userAdmin.create_date,
        })
            .from(schema_1.userAdmin)
            .where(whereClause)
            .limit(1);
        return row || null;
    }
    async updateUserAdmin(payload, where) {
        return await this.db
            .update(schema_1.userAdmin)
            .set(payload)
            .where((0, drizzle_orm_1.eq)(schema_1.userAdmin.id, where.id));
    }
    // Create role
    async createRole(payload) {
        return await this.db
            .insert(schema_1.roles)
            .values(payload)
            .returning({ id: schema_1.roles.id });
    }
    // Get all roles
    async getAllRoles(payload) {
        const conditions = [];
        if (payload.filter) {
            conditions.push((0, drizzle_orm_1.ilike)(schema_1.roles.name, `%${payload.filter}%`));
        }
        if (payload.status !== undefined) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.roles.status, payload.status));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const data = (await this.db
            .select({
            id: schema_1.roles.id,
            name: schema_1.roles.name,
            status: schema_1.roles.status,
            is_main_role: schema_1.roles.is_main_role,
            create_date: schema_1.roles.create_date,
            created_by: schema_1.roles.created_by,
            created_by_name: schema_1.userAdmin.name,
        })
            .from(schema_1.roles)
            .leftJoin(schema_1.userAdmin, (0, drizzle_orm_1.eq)(schema_1.userAdmin.id, schema_1.roles.created_by))
            .where(whereClause)
            .limit(Number(payload.limit) || projectConstants_1.DATA_LIMIT)
            .offset(Number(payload.skip) || 0)
            .orderBy((0, drizzle_orm_1.asc)(schema_1.roles.name)));
        const [totalRow] = await this.db
            .select({ total: (0, drizzle_orm_1.count)(schema_1.roles.id) })
            .from(schema_1.roles)
            .leftJoin(schema_1.userAdmin, (0, drizzle_orm_1.eq)(schema_1.userAdmin.id, schema_1.roles.created_by))
            .where(whereClause);
        return {
            data,
            total: totalRow ? Number(totalRow.total) : 0,
        };
    }
    // Check Role
    async checkRole(payload) {
        const conditions = [];
        if (payload.name)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.roles.name, payload.name));
        if (payload.id)
            conditions.push((0, drizzle_orm_1.eq)(schema_1.roles.id, payload.id));
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const [row] = await this.db
            .select({
            id: schema_1.roles.id,
            role_name: schema_1.roles.name,
            status: schema_1.roles.status,
            is_main_role: schema_1.roles.is_main_role,
            create_date: schema_1.roles.create_date,
            created_by: schema_1.roles.created_by,
            created_by_name: schema_1.userAdmin.name,
        })
            .from(schema_1.roles)
            .leftJoin(schema_1.userAdmin, (0, drizzle_orm_1.eq)(schema_1.userAdmin.id, schema_1.roles.created_by))
            .where(whereClause)
            .limit(1);
        return row || null;
    }
    // update role
    async updateRole(payload, id) {
        return await this.db.update(schema_1.roles).set(payload).where((0, drizzle_orm_1.eq)(schema_1.roles.id, id));
    }
    // Get single role with permissions
    async getAllPermissionsOfSingleRole(id) {
        return (await this.db
            .select({
            role_id: schema_1.rolePermissions.role_id,
            module_id: schema_1.rolePermissions.module_id,
            sub_module_id: schema_1.rolePermissions.sub_module_id,
            module_name: schema_1.modules.name,
            module_key: schema_1.modules.key,
            module_icon: schema_1.modules.icon,
            module_is_standalone: schema_1.modules.is_standalone,
            module_route_path: schema_1.modules.route_path,
            sub_module_name: schema_1.subModules.name,
            sub_module_key: schema_1.subModules.key,
            sub_module_icon: schema_1.subModules.icon,
            sub_module_route_path: schema_1.subModules.route_path,
            read: schema_1.rolePermissions.read,
            write: schema_1.rolePermissions.write,
            update: schema_1.rolePermissions.update,
            delete: schema_1.rolePermissions.delete,
        })
            .from(schema_1.rolePermissions)
            .leftJoin(schema_1.modules, (0, drizzle_orm_1.eq)(schema_1.rolePermissions.module_id, schema_1.modules.id))
            .leftJoin(schema_1.subModules, (0, drizzle_orm_1.eq)(schema_1.rolePermissions.sub_module_id, schema_1.subModules.id))
            .where((0, drizzle_orm_1.eq)(schema_1.rolePermissions.role_id, id))
            .orderBy((0, drizzle_orm_1.asc)(schema_1.rolePermissions.module_id), (0, drizzle_orm_1.asc)(schema_1.rolePermissions.sub_module_id)));
    }
    async checkRolePermission({ permission_id, role_id, }) {
        const [row] = await this.db
            .select({
            role_id: schema_1.rolePermissions.role_id,
            module_id: schema_1.rolePermissions.module_id,
            sub_module_id: schema_1.rolePermissions.sub_module_id,
            read: schema_1.rolePermissions.read,
            write: schema_1.rolePermissions.write,
            update: schema_1.rolePermissions.update,
            delete: schema_1.rolePermissions.delete,
        })
            .from(schema_1.rolePermissions)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.rolePermissions.role_id, role_id), (0, drizzle_orm_1.eq)(schema_1.rolePermissions.module_id, permission_id)))
            .limit(1);
        return row || null;
    }
    // insert roles permissions
    async insertRolePermission(payload) {
        return await this.db.insert(schema_1.rolePermissions).values(payload);
    }
    // Delete Role permissions
    async deleteRolePermissions(role_id) {
        return await this.db
            .delete(schema_1.rolePermissions)
            .where((0, drizzle_orm_1.eq)(schema_1.rolePermissions.role_id, role_id));
    }
    // update role permission
    async updateRolePermission(payload, permission_id, role_id) {
        return await this.db
            .update(schema_1.rolePermissions)
            .set(payload)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.rolePermissions.role_id, role_id), (0, drizzle_orm_1.eq)(schema_1.rolePermissions.module_id, permission_id)));
    }
    // create audit
    async createAudit(payload) {
        return await this.db.insert(schema_1.auditTrail).values(payload);
    }
    // get audit
    async getAudit(payload, need_total = false) {
        const conditions = [];
        if (payload.created_by) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.auditTrail.created_by, payload.created_by));
        }
        if (payload.type) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.auditTrail.type, payload.type));
        }
        if (payload.from_date && payload.to_date) {
            conditions.push((0, drizzle_orm_1.between)(schema_1.auditTrail.created_at, new Date(payload.from_date), new Date(payload.to_date)));
        }
        const whereClause = conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined;
        const data = await this.db
            .select({
            id: schema_1.auditTrail.id,
            created_by: schema_1.userAdmin.name,
            type: schema_1.auditTrail.type,
            details: schema_1.auditTrail.details,
            created_at: schema_1.auditTrail.created_at,
        })
            .from(schema_1.auditTrail)
            .leftJoin(schema_1.userAdmin, (0, drizzle_orm_1.eq)(schema_1.userAdmin.id, schema_1.auditTrail.created_by))
            .where(whereClause)
            .limit(payload.limit || 100)
            .offset(payload.skip || 0)
            .orderBy((0, drizzle_orm_1.desc)(schema_1.auditTrail.id));
        let totalCount = 0;
        if (need_total) {
            const [totalRow] = await this.db
                .select({ total: (0, drizzle_orm_1.count)(schema_1.auditTrail.id) })
                .from(schema_1.auditTrail)
                .where(whereClause);
            totalCount = totalRow ? Number(totalRow.total) : 0;
        }
        return {
            data,
            total: totalCount,
        };
    }
}
exports.default = UserAdminModel;
