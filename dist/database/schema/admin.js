"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workspace = exports.userAdmin = exports.rolePermissions = exports.subModules = exports.modules = exports.roles = exports.adminSchema = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.adminSchema = (0, pg_core_1.pgSchema)('admin');
exports.roles = exports.adminSchema.table('roles', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    name: (0, pg_core_1.varchar)('name', { length: 255 }).unique().notNull(),
    description: (0, pg_core_1.varchar)('description'),
    created_by: (0, pg_core_1.integer)('created_by'),
    status: (0, pg_core_1.boolean)('status').default(true),
    is_main_role: (0, pg_core_1.boolean)('is_main_role').default(false),
    create_date: (0, pg_core_1.timestamp)('create_date').defaultNow(),
});
exports.modules = exports.adminSchema.table('modules', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    name: (0, pg_core_1.varchar)('name').notNull(),
    key: (0, pg_core_1.varchar)('key').unique().notNull(),
    icon: (0, pg_core_1.varchar)('icon'),
    sort_order: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    is_standalone: (0, pg_core_1.boolean)('is_standalone').default(false),
    status: (0, pg_core_1.boolean)('status').default(true),
    route_path: (0, pg_core_1.varchar)('route_path'),
    created_at: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow(),
});
exports.subModules = exports.adminSchema.table('sub_modules', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    module_id: (0, pg_core_1.integer)('module_id').notNull(),
    name: (0, pg_core_1.varchar)('name', { length: 100 }).notNull(),
    key: (0, pg_core_1.varchar)('key', { length: 100 }).notNull(),
    route_path: (0, pg_core_1.varchar)('route_path', { length: 200 }),
    sort_order: (0, pg_core_1.integer)('sort_order').default(0),
    status: (0, pg_core_1.boolean)('status').notNull().default(true),
    icon: (0, pg_core_1.varchar)('icon'),
    created_at: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow(),
});
exports.rolePermissions = exports.adminSchema.table('role_permissions', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    role_id: (0, pg_core_1.integer)('role_id').notNull(),
    module_id: (0, pg_core_1.integer)('module_id'),
    sub_module_id: (0, pg_core_1.integer)('sub_module_id'),
    read: (0, pg_core_1.boolean)('read').notNull().default(false),
    write: (0, pg_core_1.boolean)('write').notNull().default(false),
    update: (0, pg_core_1.boolean)('update').notNull().default(false),
    delete: (0, pg_core_1.boolean)('delete').notNull().default(false),
}, (table) => [(0, pg_core_1.index)('idx_admin_role_perm').on(table.role_id)]);
exports.userAdmin = exports.adminSchema.table('user_admin', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    username: (0, pg_core_1.varchar)('username', { length: 255 }).unique().notNull(),
    name: (0, pg_core_1.varchar)('name', { length: 255 }).notNull(),
    email: (0, pg_core_1.varchar)('email', { length: 255 }).unique().notNull(),
    password_hash: (0, pg_core_1.text)('password_hash').notNull(),
    phone_number: (0, pg_core_1.varchar)('phone_number', { length: 20 }).notNull(),
    photo: (0, pg_core_1.varchar)('photo', { length: 255 }),
    role_id: (0, pg_core_1.integer)('role_id').notNull(),
    status: (0, pg_core_1.boolean)('status').default(true),
    created_by: (0, pg_core_1.integer)('created_by'),
    create_date: (0, pg_core_1.timestamp)('create_date').defaultNow(),
    is_main_user: (0, pg_core_1.boolean)('is_main_user').notNull().default(false),
    socket_id: (0, pg_core_1.varchar)('socket_id', { length: 255 }),
    two_fa: (0, pg_core_1.boolean)('two_fa').default(true),
    is_online: (0, pg_core_1.boolean)('is_online').notNull().default(false),
}, (table) => [
    (0, pg_core_1.index)('idx_admin_user_email').on(table.email),
    (0, pg_core_1.index)('idx_admin_user_username').on(table.username),
]);
exports.workspace = exports.adminSchema.table('workspace', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    name: (0, pg_core_1.varchar)('name').notNull(),
    key: (0, pg_core_1.varchar)('key').unique().notNull(),
    icon: (0, pg_core_1.varchar)('icon'),
    sort_order: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    is_standalone: (0, pg_core_1.boolean)('is_standalone').default(false),
    status: (0, pg_core_1.boolean)('status').default(true),
    route_path: (0, pg_core_1.varchar)('route_path'),
    created_at: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow(),
});
