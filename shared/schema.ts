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

export const REPUTATION_LEVELS = [
  { level: 1, name: "Aspiring", color: "#D16B6B" },
  { level: 2, name: "Obscure", color: "#D67F71" },
  { level: 3, name: "Rumored", color: "#DA9477" },
  { level: 4, name: "Noted", color: "#DDA87D" },
  { level: 5, name: "Established", color: "#DFE786" },
  { level: 6, name: "Renowned", color: "#C6E1A1" },
  { level: 7, name: "Celebrated", color: "#ACDABC" },
  { level: 8, name: "Eminent", color: "#93D4D7" },
  { level: 9, name: "Illustrious", color: "#5F9CFB" },
];

export const STANDING_LEVELS = [
  { level: 1, name: "Able", color: "#D16B6B" },
  { level: 2, name: "Proficient", color: "#D67F71" },
  { level: 3, name: "Distinguished", color: "#DA9477" },
  { level: 4, name: "Respected", color: "#DDA87D" },
  { level: 5, name: "Master", color: "#DFE786" },
  { level: 6, name: "Renowned", color: "#C6E1A1" },
  { level: 7, name: "Grand-Master", color: "#ACDABC" },
  { level: 8, name: "Legendary", color: "#93D4D7" },
  { level: 9, name: "Ultimate", color: "#5F9CFB" },
];

export const EXPERIENCE_LEVELS = [
  { level: 1, name: "Novice", color: "#D16B6B" },
  { level: 2, name: "Apprentice", color: "#D67F71" },
  { level: 3, name: "Neophyte", color: "#DA9477" },
  { level: 4, name: "Narrow", color: "#DDA87D" },
  { level: 5, name: "Solid", color: "#E0BC83" },
  { level: 6, name: "Broad", color: "#DFE786" },
  { level: 7, name: "Skilled", color: "#C5E3A0" },
  { level: 8, name: "Adept", color: "#ACDABC" },
  { level: 9, name: "Expert", color: "#93D4D7" },
  { level: 10, name: "Sublime", color: "#7BC6E0" },
  { level: 11, name: "Prodigious", color: "#6BB8EA" },
  { level: 12, name: "Incredible", color: "#5AAAF3" },
  { level: 13, name: "Ultimate", color: "#5F9CFB" },
  { level: 14, name: "Legendary", color: "#4A8CEB" },
  { level: 15, name: "Weighty", color: "#3A7BD5" },
];

export interface PirateReputation {
  level: number;
  name: string;
  color: string;
}

export interface PirateReputations {
  conqueror: PirateReputation | null;
  explorer: PirateReputation | null;
  patron: PirateReputation | null;
  magnate: PirateReputation | null;
}

export interface PirateSkill {
  standing: PirateReputation | null;
  experience: PirateReputation | null;
}

export interface PirateSkillCategory {
  [skillName: string]: PirateSkill;
}

export interface PirateSkills {
  piracy: PirateSkillCategory;
  carousing: PirateSkillCategory;
  crafting: PirateSkillCategory;
}

export const REPUTATION_CATEGORIES = [
  { key: 'conqueror', label: 'Conqueror', icon: '⚔️' },
  { key: 'explorer', label: 'Explorer', icon: '🗺️' },
  { key: 'patron', label: 'Patron', icon: '🎨' },
  { key: 'magnate', label: 'Magnate', icon: '💰' },
] as const;
