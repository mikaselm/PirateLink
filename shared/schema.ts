import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const pirateSearches = pgTable("pirate_searches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pirateName: text("pirate_name").notNull(),
  ocean: text("ocean").notNull(),
  searchedAt: timestamp("searched_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPirateSearchSchema = createInsertSchema(pirateSearches).pick({
  pirateName: true,
  ocean: true,
});

export const pirateSearchFormSchema = insertPirateSearchSchema.extend({
  pirateName: z.string().min(1, "Pirate name is required").max(50, "Pirate name too long"),
  ocean: z.string().min(1, "Ocean selection is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPirateSearch = z.infer<typeof insertPirateSearchSchema>;
export type PirateSearch = typeof pirateSearches.$inferSelect;
export type PirateSearchForm = z.infer<typeof pirateSearchFormSchema>;

export const PUZZLE_PIRATES_OCEANS = [
  { value: "emerald", label: "Emerald Ocean" },
  { value: "cerulean", label: "Cerulean Ocean" },
  { value: "meridian", label: "Meridian Ocean" },
  { value: "ice", label: "Ice Ocean" },
  { value: "sage", label: "Sage Ocean" },
  { value: "cobalt", label: "Cobalt Ocean" },
  { value: "jade", label: "Jade Ocean" },
  { value: "opal", label: "Opal Ocean" },
];
