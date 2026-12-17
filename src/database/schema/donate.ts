import {
  boolean,
  integer,
  pgSchema,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./dbo";

export const donateSchema = pgSchema("donate");

export const institute = donateSchema.table("institute", {
  id: serial("id").primaryKey().notNull(),
  name: varchar({ length: 255 }).notNull(),
  is_active: boolean().notNull().default(true),
  created_by: integer()
    .notNull()
    .references(() => users.id),
  created_at: timestamp("created_at", { withTimezone: false }).defaultNow(),
});

export const donateCategory = donateSchema.table("donate_category", {
  id: serial("id").primaryKey().notNull(),
  name: varchar({ length: 255 }).notNull(),
  is_active: boolean().notNull().default(true),
  created_by: integer()
    .notNull()
    .references(() => users.id),
  created_at: timestamp("created_at", { withTimezone: false }).defaultNow(),
});
