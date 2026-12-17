"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mediaFiles = exports.notificationUser = exports.notification = exports.lastNo = exports.errorLogs = exports.cronJobs = exports.auditTrail = exports.emailOtp = exports.authSessions = exports.users = exports.statusTypeEnum = exports.lastNoTypeEnum = exports.typeAuditTrailSourceEnum = exports.audienceTypeEnum = exports.notificationTypeEnum = exports.typeJobStatusEnum = exports.typeJobEnum = exports.typeEmailOtpEnum = exports.typeAuditTrailEnum = exports.typeUserEnum = exports.dboSchema = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.dboSchema = (0, pg_core_1.pgSchema)("dbo");
// Enums
exports.typeUserEnum = exports.dboSchema.enum("type_user", [
    "ADMIN",
    "DONOR",
    "STUDENT",
    "TEACHER",
]);
exports.typeAuditTrailEnum = exports.dboSchema.enum("type_audit_trail", [
    "CREATE",
    "UPDATE",
    "DELETE",
    "GET",
]);
exports.typeEmailOtpEnum = exports.dboSchema.enum("type_email_otp", [
    "RESET",
    "VERIFY",
]);
exports.typeJobEnum = exports.dboSchema.enum("type_job", [
    "CLEAN_API_LOGS",
    "CLEAN_AUDIT_LOGS",
    "CLEAN_ERROR_LOGS",
]);
exports.typeJobStatusEnum = exports.dboSchema.enum("type_job_status", [
    "SCHEDULED",
    "DONE",
    "FAILED",
    "CANCELLED",
]);
exports.notificationTypeEnum = exports.dboSchema.enum("notification_type", [
    "REMINDER",
]);
exports.audienceTypeEnum = exports.dboSchema.enum("audience_type", [
    "ALL",
    ...exports.typeUserEnum.enumValues,
]);
exports.typeAuditTrailSourceEnum = exports.dboSchema.enum("type_audit_trail_source", ["PUBLIC", ...exports.typeUserEnum.enumValues]);
exports.lastNoTypeEnum = exports.dboSchema.enum("last_no_type", [
    "D-TEA",
    "D-UNI",
    "D-DON",
    "D-STU",
    "D-ADM",
]);
exports.statusTypeEnum = exports.dboSchema.enum("status_type", [
    "PENDING",
    "APPROVED",
    "REJECTED",
]);
// Tables
exports.users = exports.dboSchema.table("users", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    email: (0, pg_core_1.varchar)("email", { length: 255 }).notNull(),
    password: (0, pg_core_1.varchar)("password", { length: 255 }).notNull(),
    user_type: (0, exports.typeUserEnum)("user_type").notNull(),
    name: (0, pg_core_1.varchar)("name", { length: 255 }).notNull(),
    phone: (0, pg_core_1.varchar)("phone", { length: 20 }),
    photo: (0, pg_core_1.varchar)("photo", { length: 255 }),
    address: (0, pg_core_1.varchar)("address", { length: 255 }),
    is_active: (0, pg_core_1.boolean)("is_active").default(true),
    created_by: (0, pg_core_1.integer)("created_by").references(() => exports.users.id),
    created_at: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
exports.authSessions = exports.dboSchema.table("auth_sessions", {
    id: (0, pg_core_1.varchar)("id", { length: 255 }).primaryKey(),
    user_id: (0, pg_core_1.integer)("user_id")
        .notNull()
        .references(() => exports.users.id),
    refresh_token_hash: (0, pg_core_1.text)("refresh_token_hash").notNull(),
    user_agent: (0, pg_core_1.varchar)("user_agent", { length: 255 }),
    ip_address: (0, pg_core_1.varchar)("ip_address", { length: 255 }),
    location: (0, pg_core_1.varchar)("location", { length: 255 }),
    device: (0, pg_core_1.varchar)("device", { length: 255 }),
    is_revoked: (0, pg_core_1.boolean)("is_revoked").default(false),
    expires_at: (0, pg_core_1.timestamp)("expires_at", { mode: "string" }).notNull(),
    created_at: (0, pg_core_1.timestamp)("created_at", { mode: "string" }).defaultNow(),
}, (table) => [
    (0, pg_core_1.index)("idx_dbo_auth_sessions_user").on(table.user_id),
    (0, pg_core_1.index)("idx_dbo_auth_sessions_token").on(table.refresh_token_hash),
]);
exports.emailOtp = exports.dboSchema.table("email_otp", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    email: (0, pg_core_1.varchar)("email", { length: 255 }).notNull(),
    hashed_otp: (0, pg_core_1.varchar)("hashed_otp", { length: 255 }).notNull(),
    type: (0, exports.typeEmailOtpEnum)("type").notNull(),
    tried: (0, pg_core_1.integer)("tried").default(0),
    matched: (0, pg_core_1.boolean)("matched").default(false),
    create_date: (0, pg_core_1.timestamp)("create_date").defaultNow(),
}, (table) => [
    (0, pg_core_1.index)("idx_dbo_email_otp_lookup").on(table.email, table.type, table.matched),
]);
exports.auditTrail = exports.dboSchema.table("audit_trail", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    created_by: (0, pg_core_1.integer)("created_by").notNull(),
    type: (0, exports.typeAuditTrailEnum)("type").notNull(),
    source: (0, exports.typeAuditTrailSourceEnum)("source").notNull(),
    details: (0, pg_core_1.text)("details").notNull(),
    payload: (0, pg_core_1.json)("payload"),
    created_at: (0, pg_core_1.timestamp)("created_at").notNull().defaultNow(),
}, (table) => [
    (0, pg_core_1.index)("idx_dbo_audit_trail_created").on(table.created_by, table.source),
]);
exports.cronJobs = exports.dboSchema.table("cron_jobs", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    job_id: (0, pg_core_1.varchar)("job_id").notNull(),
    status: (0, exports.typeJobStatusEnum)("status").notNull().default("SCHEDULED"),
    publish_date: (0, pg_core_1.timestamp)("publish_date").notNull(),
    type: (0, exports.typeJobEnum)("type").notNull(),
    created_by: (0, pg_core_1.integer)("created_by").notNull(),
    ref_id: (0, pg_core_1.integer)("ref_id").notNull(),
    data: (0, pg_core_1.json)("data"),
    created_at: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
exports.errorLogs = exports.dboSchema.table("error_logs", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    level: (0, pg_core_1.varchar)("level", { length: 20 }).notNull(),
    message: (0, pg_core_1.text)("message").notNull(),
    stack_trace: (0, pg_core_1.text)("stack_trace"),
    source: (0, pg_core_1.varchar)("source", { length: 20 }),
    user_id: (0, pg_core_1.integer)("user_id").references(() => exports.users.id),
    url: (0, pg_core_1.varchar)("url", { length: 2083 }),
    http_method: (0, pg_core_1.varchar)("http_method", { length: 10 }),
    metadata: (0, pg_core_1.json)("metadata"),
    created_at: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
exports.lastNo = exports.dboSchema.table("last_no", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    type: (0, exports.lastNoTypeEnum)("type").unique().notNull(),
    last_number: (0, pg_core_1.bigint)("last_number", { mode: "number" })
        .notNull()
        .default(1001),
    last_created: (0, pg_core_1.timestamp)("last_created"),
});
exports.notification = exports.dboSchema.table("notification", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    message: (0, pg_core_1.varchar)("message").notNull(),
    ref_id: (0, pg_core_1.integer)("ref_id"),
    type: (0, exports.notificationTypeEnum)("type"),
    user_id: (0, pg_core_1.integer)("user_id").references(() => exports.users.id),
    target_audience: (0, exports.audienceTypeEnum)("target_audience"),
    created_at: (0, pg_core_1.timestamp)("created_at").notNull().defaultNow(),
});
exports.notificationUser = exports.dboSchema.table("notification_user", {
    notification_id: (0, pg_core_1.integer)("notification_id").notNull(),
    user_id: (0, pg_core_1.integer)("user_id").notNull(),
    is_read: (0, pg_core_1.boolean)("is_read").notNull().default(false),
    read_at: (0, pg_core_1.timestamp)("read_at"),
}, (table) => [
    (0, pg_core_1.primaryKey)({ columns: [table.notification_id, table.user_id] }),
    (0, pg_core_1.index)("idx_dbo_notification_user").on(table.user_id, table.is_read),
]);
exports.mediaFiles = exports.dboSchema.table("media_files", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    url: (0, pg_core_1.text)("url").notNull(),
    file_type: (0, pg_core_1.varchar)("file_type", { length: 100 }).notNull(),
    title: (0, pg_core_1.varchar)("title", { length: 255 }).notNull(),
    description: (0, pg_core_1.text)("description"),
    created_at: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
