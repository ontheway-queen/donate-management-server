import {
  AnyPgColumn,
  bigint,
  boolean,
  index,
  integer,
  json,
  pgSchema,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const dboSchema = pgSchema("dbo");

// Enums
export const typeUserEnum = dboSchema.enum("type_user", [
  "ADMIN",
  "DONOR",
  "STUDENT",
  "TEACHER",
]);

export const typeAuditTrailEnum = dboSchema.enum("type_audit_trail", [
  "CREATE",
  "UPDATE",
  "DELETE",
  "GET",
]);

export const typeEmailOtpEnum = dboSchema.enum("type_email_otp", [
  "RESET",
  "VERIFY",
]);

export const typeJobEnum = dboSchema.enum("type_job", [
  "CLEAN_API_LOGS",
  "CLEAN_AUDIT_LOGS",
  "CLEAN_ERROR_LOGS",
]);

export const typeJobStatusEnum = dboSchema.enum("type_job_status", [
  "SCHEDULED",
  "DONE",
  "FAILED",
  "CANCELLED",
]);

export const notificationTypeEnum = dboSchema.enum("notification_type", [
  "REMINDER",
]);

export const audienceTypeEnum = dboSchema.enum("audience_type", [
  "ALL",
  ...typeUserEnum.enumValues,
]);

export const typeAuditTrailSourceEnum = dboSchema.enum(
  "type_audit_trail_source",
  ["PUBLIC", ...typeUserEnum.enumValues],
);

export const lastNoTypeEnum = dboSchema.enum("last_no_type", [
  "D-TEA",
  "D-UNI",
  "D-DON",
  "D-STU",
  "D-ADM",
]);

export const statusTypeEnum = dboSchema.enum("status_type", [
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

// Tables

export const users = dboSchema.table("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  user_type: typeUserEnum("user_type").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  photo: varchar("photo", { length: 255 }),
  address: varchar("address", { length: 255 }),
  is_active: boolean("is_active").default(true),
  created_by: integer("created_by").references((): AnyPgColumn => users.id),
  created_at: timestamp("created_at").defaultNow(),
});

export const authSessions = dboSchema.table(
  "auth_sessions",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => users.id),
    refresh_token_hash: text("refresh_token_hash").notNull(),
    user_agent: varchar("user_agent", { length: 255 }),
    ip_address: varchar("ip_address", { length: 255 }),
    location: varchar("location", { length: 255 }),
    device: varchar("device", { length: 255 }),
    is_revoked: boolean("is_revoked").default(false),
    expires_at: timestamp("expires_at", { mode: "string" }).notNull(),
    created_at: timestamp("created_at", { mode: "string" }).defaultNow(),
  },
  (table) => [
    index("idx_dbo_auth_sessions_user").on(table.user_id),
    index("idx_dbo_auth_sessions_token").on(table.refresh_token_hash),
  ],
);

export const emailOtp = dboSchema.table(
  "email_otp",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    hashed_otp: varchar("hashed_otp", { length: 255 }).notNull(),
    type: typeEmailOtpEnum("type").notNull(),
    tried: integer("tried").default(0),
    matched: boolean("matched").default(false),
    create_date: timestamp("create_date").defaultNow(),
  },
  (table) => [
    index("idx_dbo_email_otp_lookup").on(
      table.email,
      table.type,
      table.matched,
    ),
  ],
);

export const auditTrail = dboSchema.table(
  "audit_trail",
  {
    id: serial("id").primaryKey(),
    created_by: integer("created_by").notNull(),
    type: typeAuditTrailEnum("type").notNull(),
    source: typeAuditTrailSourceEnum("source").notNull(),
    details: text("details").notNull(),
    payload: json("payload"),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_dbo_audit_trail_created").on(table.created_by, table.source),
  ],
);

export const cronJobs = dboSchema.table("cron_jobs", {
  id: serial("id").primaryKey(),
  job_id: varchar("job_id").notNull(),
  status: typeJobStatusEnum("status").notNull().default("SCHEDULED"),
  publish_date: timestamp("publish_date").notNull(),
  type: typeJobEnum("type").notNull(),
  created_by: integer("created_by").notNull(),
  ref_id: integer("ref_id").notNull(),
  data: json("data"),
  created_at: timestamp("created_at").defaultNow(),
});

export const errorLogs = dboSchema.table("error_logs", {
  id: serial("id").primaryKey(),
  level: varchar("level", { length: 20 }).notNull(),
  message: text("message").notNull(),
  stack_trace: text("stack_trace"),
  source: varchar("source", { length: 20 }),
  user_id: integer("user_id").references(() => users.id),
  url: varchar("url", { length: 2083 }),
  http_method: varchar("http_method", { length: 10 }),
  metadata: json("metadata"),
  created_at: timestamp("created_at").defaultNow(),
});

export const lastNo = dboSchema.table("last_no", {
  id: serial("id").primaryKey(),
  type: lastNoTypeEnum("type").unique().notNull(),
  last_number: bigint("last_number", { mode: "number" })
    .notNull()
    .default(1001),
  last_created: timestamp("last_created"),
});

export const notification = dboSchema.table("notification", {
  id: serial("id").primaryKey(),
  message: varchar("message").notNull(),
  ref_id: integer("ref_id"),
  type: notificationTypeEnum("type"),
  user_id: integer("user_id").references(() => users.id),
  target_audience: audienceTypeEnum("target_audience"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const notificationUser = dboSchema.table(
  "notification_user",
  {
    notification_id: integer("notification_id").notNull(),
    user_id: integer("user_id").notNull(),
    is_read: boolean("is_read").notNull().default(false),
    read_at: timestamp("read_at"),
  },
  (table) => [
    primaryKey({ columns: [table.notification_id, table.user_id] }),
    index("idx_dbo_notification_user").on(table.user_id, table.is_read),
  ],
);

export const mediaFiles = dboSchema.table("media_files", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  file_type: varchar("file_type", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  created_at: timestamp("created_at").defaultNow(),
});
