"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.donateCategory = exports.institute = exports.donateSchema = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const dbo_1 = require("./dbo");
exports.donateSchema = (0, pg_core_1.pgSchema)("donate");
exports.institute = exports.donateSchema.table("institute", {
    id: (0, pg_core_1.serial)("id").primaryKey().notNull(),
    name: (0, pg_core_1.varchar)({ length: 255 }).notNull(),
    is_active: (0, pg_core_1.boolean)().notNull().default(true),
    created_by: (0, pg_core_1.integer)()
        .notNull()
        .references(() => dbo_1.users.id),
    created_at: (0, pg_core_1.timestamp)("created_at", { withTimezone: false }).defaultNow(),
});
exports.donateCategory = exports.donateSchema.table("donate_category", {
    id: (0, pg_core_1.serial)("id").primaryKey().notNull(),
    name: (0, pg_core_1.varchar)({ length: 255 }).notNull(),
    is_active: (0, pg_core_1.boolean)().notNull().default(true),
    created_by: (0, pg_core_1.integer)()
        .notNull()
        .references(() => dbo_1.users.id),
    created_at: (0, pg_core_1.timestamp)("created_at", { withTimezone: false }).defaultNow(),
});
