import { pgTable, uuid, jsonb } from "drizzle-orm/pg-core";
export const environments = pgTable("environments", {
  owner: uuid("owner").primaryKey(),
  settings: jsonb("settings").notNull(),
});
