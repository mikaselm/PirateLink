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

// Enhanced trophy data structure
export interface TrophyStatistics {
  obtainable: number;
  historical: number;  
  total: number;
  reputationPercentage: number;
  lastUpdated: string;
}

export interface RecentTrophy {
  name: string;
  imageUrl: string;
  earnedDate?: string;
}

export interface TrophyPageData {
  earnedTrophies: TrophyData[];
  statistics: TrophyStatistics;
  recentTrophies: RecentTrophy[];
}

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

// Ship types and their specifications (from YPPedia) - ordered as specified
export const SHIP_TYPES = [
  { name: 'Sloop', pirates: 7, sails: 3, carp: 2, bilge: 2, guns: 1, gunSize: 'small', shots: 4, mass: 13500, volume: 20250, maxMercs: 6, minSpeedLP: 1.0, maxSpeedLP: 5.0 },
  { name: 'Cutter', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 2, gunSize: 'small', shots: 8, mass: 40500, volume: 60750, maxMercs: 10, minSpeedLP: 1.0, maxSpeedLP: 5.0 },
  { name: 'Dhow', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 1, gunSize: 'medium', shots: 4, mass: 13500, volume: 20250, maxMercs: 10, minSpeedLP: 1.0, maxSpeedLP: 5.0 },
  { name: 'Fanchuan', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 1, gunSize: 'large', shots: 4, mass: 13500, volume: 20250, maxMercs: 10, minSpeedLP: 1.0, maxSpeedLP: 5.0 },
  { name: 'Longship', pirates: 15, sails: 5, carp: 3, bilge: 3, guns: 3, gunSize: 'small', shots: 12, mass: 13500, volume: 20250, maxMercs: 13, minSpeedLP: 1.25, maxSpeedLP: 5.0 },
  { name: 'Baghlah', pirates: 18, sails: 6, carp: 4, bilge: 4, guns: 3, gunSize: 'medium', shots: 12, mass: 18000, volume: 27000, maxMercs: 16, minSpeedLP: 1.25, maxSpeedLP: 5.0 },
  { name: 'Junk', pirates: 18, sails: 6, carp: 4, bilge: 4, guns: 3, gunSize: 'large', shots: 12, mass: 18000, volume: 27000, maxMercs: 16, minSpeedLP: 1.42, maxSpeedLP: 5.0 },
  { name: 'Merchant Brig', pirates: 20, sails: 6, carp: 9, bilge: 6, guns: 2, gunSize: 'medium', shots: 8, mass: 90000, volume: 135000, maxMercs: 18, minSpeedLP: 1.25, maxSpeedLP: 5.0 },
  { name: 'War Brig', pirates: 30, sails: 9, carp: 6, bilge: 4, guns: 4, gunSize: 'medium', shots: 16, mass: 54000, volume: 81000, maxMercs: 23, minSpeedLP: 1.25, maxSpeedLP: 5.0 },
  { name: 'Merchant Galleon', pirates: 30, sails: 9, carp: 14, bilge: 14, guns: 3, gunSize: 'large', shots: 12, mass: 270000, volume: 405000, maxMercs: 28, minSpeedLP: 1.67, maxSpeedLP: 5.0 },
  { name: 'War Galleon', pirates: 40, sails: 12, carp: 8, bilge: 7, guns: 6, gunSize: 'large', shots: 24, mass: 90000, volume: 135000, maxMercs: 32, minSpeedLP: 1.67, maxSpeedLP: 5.0 },
  { name: 'Xebec', pirates: 45, sails: 14, carp: 9, bilge: 8, guns: 6, gunSize: 'medium', shots: 24, mass: 121500, volume: 182250, maxMercs: 36, minSpeedLP: 1.67, maxSpeedLP: 5.0 },
  { name: 'War Frigate', pirates: 75, sails: 18, carp: 18, bilge: 12, guns: 6, gunSize: 'large', shots: 24, mass: 216000, volume: 324000, maxMercs: 54, minSpeedLP: 1.67, maxSpeedLP: 5.0 },
  { name: 'Grand Frigate', pirates: 159, sails: 30, carp: 24, bilge: 16, guns: 6, gunSize: 'large', shots: 24, mass: 540000, volume: 810000, maxMercs: 75, minSpeedLP: 1.67, maxSpeedLP: 5.0 }
] as const;

// Emerald Ocean archipelago and colonization data
export const EMERALD_ARCHIPELAGOS = {
  "Canis Archipelago": [
    { "name": "Armstrong Island", "colonized": true },
    { "name": "Atchafalaya Island", "colonized": false },
    { "name": "Immokalee Island", "colonized": false },
    { "name": "Moultrie Island", "colonized": true },
    { "name": "Sho-ke Island", "colonized": true },
    { "name": "Sirius Island", "colonized": true },
    { "name": "Tumult Island", "colonized": true }
  ],
  "Crab Archipelago": [
    { "name": "The Beaufort Islands", "colonized": false },
    { "name": "Messier's Crown", "colonized": true },
    { "name": "Nunataq Island", "colonized": true },
    { "name": "Paollu Island", "colonized": true },
    { "name": "Qaniit Island", "colonized": true }
  ],
  "Dodo Archipelago": [
    { "name": "Ancoraggio Island", "colonized": false },
    { "name": "Fluke Island", "colonized": false },
    { "name": "Kakraphoon Island", "colonized": true }
  ],
  "Eagle Archipelago": [
    { "name": "Cambium Island", "colonized": false },
    { "name": "Hubble's Eye", "colonized": true },
    { "name": "Ilha da Aguia", "colonized": true },
    { "name": "Ix Chel", "colonized": true },
    { "name": "Manu Island", "colonized": true }
  ],
  "Gull Archipelago": [
    { "name": "Admiral Island", "colonized": true },
    { "name": "Basset Island", "colonized": true },
    { "name": "Bryher Island", "colonized": false },
    { "name": "Cromwell Island", "colonized": true },
    { "name": "Hook Shelf", "colonized": false },
    { "name": "Isle of Kent", "colonized": true },
    { "name": "Lincoln Island", "colonized": true },
    { "name": "Wensleydale", "colonized": true }
  ],
  "Horse Head Archipelago": [
    { "name": "Anegada Island", "colonized": true },
    { "name": "Barnard Island", "colonized": false },
    { "name": "The Lowland Hundred", "colonized": true },
    { "name": "Lyonesse Island", "colonized": false },
    { "name": "Myvatn Island", "colonized": true }
  ],
  "Ibis Archipelago": [
    { "name": "Arakoua Island", "colonized": true },
    { "name": "Aten Island", "colonized": false },
    { "name": "Barbary Island", "colonized": true },
    { "name": "Caravanserai Island", "colonized": true },
    { "name": "Kasidim Island", "colonized": true },
    { "name": "Kiwara Island", "colonized": true },
    { "name": "Terjit Island", "colonized": true },
    { "name": "Tichka Plateau", "colonized": true }
  ],
  "Orion Archipelago": [
    { "name": "Aimuari Island", "colonized": true },
    { "name": "Chachapoya Island", "colonized": true },
    { "name": "Matariki Island", "colonized": true },
    { "name": "Pukru Island", "colonized": true },
    { "name": "Quetzal Island", "colonized": true },
    { "name": "Saiph Island", "colonized": true },
    { "name": "Toba Island", "colonized": true }
  ],
  "Osprey Archipelago": [
    { "name": "Albatross Island", "colonized": true },
    { "name": "Ambush Island", "colonized": true },
    { "name": "Deadlight Dunes", "colonized": false },
    { "name": "Gauntlet Island", "colonized": true },
    { "name": "Jack's Last Gift", "colonized": false },
    { "name": "Mirage Island", "colonized": true },
    { "name": "Scurvy Reef", "colonized": true }
  ],
  "Pelican Archipelago": [
    { "name": "Blackthorpe Island", "colonized": true },
    { "name": "Cook Island", "colonized": false },
    { "name": "Descartes Isle", "colonized": true },
    { "name": "Fowler Island", "colonized": false },
    { "name": "Greenwich Island", "colonized": true },
    { "name": "Halley Island", "colonized": true },
    { "name": "Spaniel Island", "colonized": true },
    { "name": "Starfish Island", "colonized": true },
    { "name": "Ventress Island", "colonized": true }
  ],
  "Pleiades Archipelago": [
    { "name": "Accompong Island", "colonized": true },
    { "name": "Gallows Island", "colonized": true },
    { "name": "Iocane Island", "colonized": true },
    { "name": "Maia Island", "colonized": false },
    { "name": "Morgana Island", "colonized": true },
    { "name": "Paihia Island", "colonized": true },
    { "name": "Umbarten Island", "colonized": true }
  ],
  "Puffin Archipelago": [
    { "name": "Auk Island", "colonized": false },
    { "name": "Cryo Island", "colonized": true },
    { "name": "Hoarfrost Island", "colonized": false }
  ],
  "Stork Archipelago": [
    { "name": "Amity Island", "colonized": true },
    { "name": "Bowditch Island", "colonized": true },
    { "name": "Hinga Island", "colonized": false },
    { "name": "Penobscot Island", "colonized": true },
    { "name": "Rowes Island", "colonized": true },
    { "name": "Scrimshaw Island", "colonized": true },
    { "name": "Squibnocket Island", "colonized": true },
    { "name": "Wissahickon Island", "colonized": true }
  ],
  "Tern Archipelago": [
    { "name": "Ashkelon Arch", "colonized": true },
    { "name": "Kashgar Island", "colonized": true },
    { "name": "Morannon Island", "colonized": true }
  ],
  "Ursa Archipelago": [
    { "name": "Alkaid Island", "colonized": true },
    { "name": "Doyle Island", "colonized": true },
    { "name": "Edgar's Choice", "colonized": false },
    { "name": "Isle of Keris", "colonized": false },
    { "name": "Marlowe Island", "colonized": true },
    { "name": "McGuffin's Isle", "colonized": true },
    { "name": "Sayers Rock", "colonized": true }
  ]
} as const;

// Helper function to get island info
export interface IslandInfo {
  name: string;
  archipelago: string;
  colonized: boolean;
}

export function getIslandInfo(islandName: string): IslandInfo | null {
  for (const [archipelago, islands] of Object.entries(EMERALD_ARCHIPELAGOS)) {
    const island = islands.find(i => i.name === islandName);
    if (island) {
      return {
        name: island.name,
        archipelago,
        colonized: island.colonized
      };
    }
  }
  return null;
}

// Sample islands for each ocean
export const OCEAN_ISLANDS = {
  'emerald': [
    'Admiral Island', 'Alkaid Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island'
  ],
  'cerulean': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'meridian': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'ice': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'sage': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'cobalt': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'jade': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ],
  'opal': [
    'Admiral Island', 'Barbary Island', 'Chachapoya Island', 'Descartes Isle', 'Emperor Island', 'Fintan Island', 'Greenwich Island', 'Harmattan Island', 'Iris Island', 'Jubilee Island'
  ]
} as const;

// Pillaging calculations
export interface PillageCalculation {
  shipType: string;
  startIsland: string;
  endIsland: string;
  leaguePoints: number;
  travelTimeMinutes: number;
  mercenariesHired: number;
  rumCost: number;
  rumSpiceCost: number;
  totalCost: number;
}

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
  { level: 2, name: "Neophyte", color: "#D67F71" },
  { level: 3, name: "Apprentice", color: "#DA9477" },
  { level: 4, name: "Narrow", color: "#DDA87D" },
  { level: 5, name: "Broad", color: "#E0BC83" },
  { level: 6, name: "Solid", color: "#DFE786" },
  { level: 7, name: "Weighty", color: "#C5E3A0" },
  { level: 8, name: "Expert", color: "#ACDABC" },
  { level: 9, name: "Paragon", color: "#93D4D7" },
  { level: 10, name: "Illustrious", color: "#7BC6E0" },
  { level: 11, name: "Sublime", color: "#6BB8EA" },
  { level: 12, name: "Revered", color: "#5AAAF3" },
  { level: 13, name: "Exalted", color: "#5F9CFB" },
  { level: 14, name: "Transcendent", color: "#3A7BD5" },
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

// Skills-based trophy categories for focused trophy system
export const SKILLS_TROPHY_CATEGORIES = {
  reputation: {
    name: "Reputation Trophies",
    trophies: [
      {
        name: "Ultimate Conqueror",
        requirement: "Achieve Legendary standing in all Piracy puzzles",
        imageUrl: "https://yppedia.puzzlepirates.com/images/5/55/Trophy-Ultimate_Conqueror.png"
      },
      {
        name: "Ultimate Explorer", 
        requirement: "Achieve Legendary standing in all Exploration puzzles",
        imageUrl: "https://yppedia.puzzlepirates.com/images/4/4c/Trophy-Ultimate_Explorer.png"
      },
      {
        name: "Ultimate Patron",
        requirement: "Achieve Legendary standing in all Carousing puzzles", 
        imageUrl: "https://yppedia.puzzlepirates.com/images/8/8f/Trophy-Ultimate_Patron.png"
      },
      {
        name: "Ultimate Magnate",
        requirement: "Achieve Legendary standing in all Crafting puzzles",
        imageUrl: "https://yppedia.puzzlepirates.com/images/2/26/Trophy-Ultimate_Magnate.png"
      }
    ]
  },
  ultimatePuzzles: {
    name: "Ultimate Puzzle Trophies",
    trophies: [
      {
        name: "Ultimate Sailor",
        requirement: "Achieve Ultimate standing in Sailing",
        imageUrl: "https://yppedia.puzzlepirates.com/images/5/5a/Trophy-Ultimate_Sailor.png"
      },
      {
        name: "Ultimate Rigger",
        requirement: "Achieve Ultimate standing in Rigging",
        imageUrl: "https://yppedia.puzzlepirates.com/images/8/87/Trophy-Ultimate_Rigger.png"
      },
      {
        name: "Ultimate Carpenter", 
        requirement: "Achieve Ultimate standing in Carpentry",
        imageUrl: "https://yppedia.puzzlepirates.com/images/c/c6/Trophy-Ultimate_Carpenter.png"
      },
      {
        name: "Ultimate Bilger",
        requirement: "Achieve Ultimate standing in Bilging",
        imageUrl: "https://yppedia.puzzlepirates.com/images/9/9a/Trophy-Ultimate_Bilger.png"
      },
      {
        name: "Ultimate Gunner",
        requirement: "Achieve Ultimate standing in Gunnery",
        imageUrl: "https://yppedia.puzzlepirates.com/images/a/a0/Trophy-Ultimate_Gunner.png"
      },
      {
        name: "Ultimate Treasure Hauler",
        requirement: "Achieve Ultimate standing in Treasure Haul",
        imageUrl: "https://yppedia.puzzlepirates.com/images/f/fc/Trophy-Ultimate_Treasure_Hauler.png"
      },
      {
        name: "Ultimate Navigator",
        requirement: "Achieve Ultimate standing in Navigation",
        imageUrl: "https://yppedia.puzzlepirates.com/images/4/43/Trophy-Ultimate_Navigator.png"
      },
      {
        name: "Ultimate Battle Navigator",
        requirement: "Achieve Ultimate standing in Battle Navigation",
        imageUrl: "https://yppedia.puzzlepirates.com/images/6/6a/Trophy-Ultimate_Battle_Navigator.png"
      },
      {
        name: "Ultimate Swordfighter",
        requirement: "Achieve Ultimate standing in Sword Fighting",
        imageUrl: "https://yppedia.puzzlepirates.com/images/1/10/Trophy-Ultimate_Swordfighter.png"
      },
      {
        name: "Ultimate Rumbler",
        requirement: "Achieve Ultimate standing in Rumble",
        imageUrl: "https://yppedia.puzzlepirates.com/images/7/7f/Trophy-Ultimate_Rumbler.png"
      },
      {
        name: "Ultimate Drinker",
        requirement: "Achieve Ultimate standing in Drinking",
        imageUrl: "https://yppedia.puzzlepirates.com/images/a/ab/Trophy-Ultimate_Drinker.png"
      },
      {
        name: "Ultimate Hearts Player",
        requirement: "Achieve Ultimate standing in Hearts",
        imageUrl: "https://yppedia.puzzlepirates.com/images/5/50/Trophy-Ultimate_Hearts_Player.png"
      },
      {
        name: "Ultimate Spades Player", 
        requirement: "Achieve Ultimate standing in Spades",
        imageUrl: "https://yppedia.puzzlepirates.com/images/8/85/Trophy-Ultimate_Spades_Player.png"
      },
      {
        name: "Ultimate Poker Player",
        requirement: "Achieve Ultimate standing in Poker",
        imageUrl: "https://yppedia.puzzlepirates.com/images/e/ea/Trophy-Ultimate_Poker_Player.png"
      },
      {
        name: "Ultimate Treasure Dropper",
        requirement: "Achieve Ultimate standing in Treasure Drop",
        imageUrl: "https://yppedia.puzzlepirates.com/images/d/d1/Trophy-Ultimate_Treasure_Dropper.png"
      },
      {
        name: "Ultimate Distiller",
        requirement: "Achieve Ultimate standing in Distilling",
        imageUrl: "https://yppedia.puzzlepirates.com/images/3/3e/Trophy-Ultimate_Distiller.png"
      },
      {
        name: "Ultimate Alchemist",
        requirement: "Achieve Ultimate standing in Alchemistry",
        imageUrl: "https://yppedia.puzzlepirates.com/images/4/4e/Trophy-Ultimate_Alchemist.png"
      },
      {
        name: "Ultimate Shipwright",
        requirement: "Achieve Ultimate standing in Shipwrightery",
        imageUrl: "https://yppedia.puzzlepirates.com/images/6/64/Trophy-Ultimate_Shipwright.png"
      },
      {
        name: "Ultimate Blacksmith",
        requirement: "Achieve Ultimate standing in Blacksmithing",
        imageUrl: "https://yppedia.puzzlepirates.com/images/7/79/Trophy-Ultimate_Blacksmith.png"
      },
      {
        name: "Ultimate Forager",
        requirement: "Achieve Ultimate standing in Foraging",
        imageUrl: "https://yppedia.puzzlepirates.com/images/f/f4/Trophy-Ultimate_Forager.png"
      },
      {
        name: "Ultimate Weaver",
        requirement: "Achieve Ultimate standing in Weaving",
        imageUrl: "https://yppedia.puzzlepirates.com/images/1/1e/Trophy-Ultimate_Weaver.png"
      },
      {
        name: "Ultimate Crafter",
        requirement: "Achieve Ultimate standing in all Crafting puzzles",
        imageUrl: "https://yppedia.puzzlepirates.com/images/b/b8/Trophy-Ultimate_Crafter.png"
      }
    ]
  },
  incrediblePuzzles: {
    name: "Incredible Puzzle Trophies", 
    trophies: [
      {
        name: "Incredible Sailor",
        requirement: "Achieve Incredible standing in Sailing",
        imageUrl: "https://yppedia.puzzlepirates.com/images/1/1c/Trophy-Incredible_Sailor.png"
      },
      {
        name: "Incredible Rigger",
        requirement: "Achieve Incredible standing in Rigging",
        imageUrl: "https://yppedia.puzzlepirates.com/images/5/50/Trophy-Incredible_Rigger.png"
      },
      {
        name: "Incredible Carpenter",
        requirement: "Achieve Incredible standing in Carpentry",
        imageUrl: "https://yppedia.puzzlepirates.com/images/a/a8/Trophy-Incredible_Carpenter.png"
      },
      {
        name: "Incredible Bilger", 
        requirement: "Achieve Incredible standing in Bilging",
        imageUrl: "https://yppedia.puzzlepirates.com/images/3/39/Trophy-Incredible_Bilger.png"
      },
      {
        name: "Incredible Gunner",
        requirement: "Achieve Incredible standing in Gunnery",
        imageUrl: "https://yppedia.puzzlepirates.com/images/7/7c/Trophy-Incredible_Gunner.png"
      },
      {
        name: "Incredible Treasure Hauler",
        requirement: "Achieve Incredible standing in Treasure Haul",
        imageUrl: "https://yppedia.puzzlepirates.com/images/d/d6/Trophy-Incredible_Treasure_Hauler.png"
      },
      {
        name: "Incredible Navigator",
        requirement: "Achieve Incredible standing in Navigation",
        imageUrl: "https://yppedia.puzzlepirates.com/images/c/c0/Trophy-Incredible_Navigator.png"
      },
      {
        name: "Incredible Battle Navigator",
        requirement: "Achieve Incredible standing in Battle Navigation",
        imageUrl: "https://yppedia.puzzlepirates.com/images/0/0a/Trophy-Incredible_Battle_Navigator.png"
      },
      {
        name: "Incredible Swordfighter",
        requirement: "Achieve Incredible standing in Sword Fighting",
        imageUrl: "https://yppedia.puzzlepirates.com/images/8/82/Trophy-Incredible_Swordfighter.png"
      },
      {
        name: "Incredible Rumbler",
        requirement: "Achieve Incredible standing in Rumble",
        imageUrl: "https://yppedia.puzzlepirates.com/images/f/f6/Trophy-Incredible_Rumbler.png"
      }
    ]
  }
} as const;

export interface TrophyData {
  name: string;
  imageUrl: string;
  isEarned: boolean;
}

export interface Trophy {
  name: string;
  requirement: string;
  imageUrl: string;
}

// YPPedia trophy image URLs - these are the standard trophy images
export const YPPEDIA_TROPHY_IMAGES: Record<string, string> = {
  "Battered Hat": "https://yppedia.puzzlepirates.com/images/2/25/Trophy-Battered_Hat.png",
  "Weathered Helm": "https://yppedia.puzzlepirates.com/images/e/e2/Trophy-Weathered_Helm.png",
  "Flag Bearer": "https://yppedia.puzzlepirates.com/images/a/a7/Trophy-Flag_Bearer.png",
  "Color Guard": "https://yppedia.puzzlepirates.com/images/1/18/Trophy-Color_Guard.png",
  "Old Glory": "https://yppedia.puzzlepirates.com/images/6/6b/Trophy-Old_Glory.png",
  "Victory Banner": "https://yppedia.puzzlepirates.com/images/4/4f/Trophy-Victory_Banner.png",
  "Ultimate Forager": "https://yppedia.puzzlepirates.com/images/f/f4/Trophy-Ultimate_Forager.png",
  "Ultimate Sailor": "https://yppedia.puzzlepirates.com/images/5/5a/Trophy-Ultimate_Sailor.png",
  "Ultimate Rigger": "https://yppedia.puzzlepirates.com/images/8/87/Trophy-Ultimate_Rigger.png",
  "Ultimate Carpenter": "https://yppedia.puzzlepirates.com/images/c/c6/Trophy-Ultimate_Carpenter.png",
  "Ultimate Bilger": "https://yppedia.puzzlepirates.com/images/9/9a/Trophy-Ultimate_Bilger.png",
  "Ultimate Gunner": "https://yppedia.puzzlepirates.com/images/a/a0/Trophy-Ultimate_Gunner.png",
  "Ultimate Treasure Hauler": "https://yppedia.puzzlepirates.com/images/f/fc/Trophy-Ultimate_Treasure_Hauler.png",
  "Ultimate Navigator": "https://yppedia.puzzlepirates.com/images/4/43/Trophy-Ultimate_Navigator.png",
  "Ultimate Battle Navigator": "https://yppedia.puzzlepirates.com/images/6/6a/Trophy-Ultimate_Battle_Navigator.png",
  "Ultimate Swordfighter": "https://yppedia.puzzlepirates.com/images/1/10/Trophy-Ultimate_Swordfighter.png",
  "Ultimate Rumbler": "https://yppedia.puzzlepirates.com/images/7/7f/Trophy-Ultimate_Rumbler.png",
  "Ultimate Drinker": "https://yppedia.puzzlepirates.com/images/a/ab/Trophy-Ultimate_Drinker.png",
  "Ultimate Hearts Player": "https://yppedia.puzzlepirates.com/images/5/50/Trophy-Ultimate_Hearts_Player.png",
  "Ultimate Spades Player": "https://yppedia.puzzlepirates.com/images/8/85/Trophy-Ultimate_Spades_Player.png",
  "Ultimate Poker Player": "https://yppedia.puzzlepirates.com/images/e/ea/Trophy-Ultimate_Poker_Player.png",
  "Ultimate Treasure Dropper": "https://yppedia.puzzlepirates.com/images/d/d1/Trophy-Ultimate_Treasure_Dropper.png",
  "Ultimate Distiller": "https://yppedia.puzzlepirates.com/images/3/3e/Trophy-Ultimate_Distiller.png",
  "Ultimate Alchemist": "https://yppedia.puzzlepirates.com/images/4/4e/Trophy-Ultimate_Alchemist.png",
  "Ultimate Shipwright": "https://yppedia.puzzlepirates.com/images/6/64/Trophy-Ultimate_Shipwright.png",
  "Ultimate Blacksmith": "https://yppedia.puzzlepirates.com/images/7/79/Trophy-Ultimate_Blacksmith.png",
  "Ultimate Weaver": "https://yppedia.puzzlepirates.com/images/1/1e/Trophy-Ultimate_Weaver.png",
  "Ultimate Crafter": "https://yppedia.puzzlepirates.com/images/b/b8/Trophy-Ultimate_Crafter.png"
};

export const REPUTATION_CATEGORIES = [
  { key: 'conqueror', label: 'Conqueror', icon: '⚔️' },
  { key: 'explorer', label: 'Explorer', icon: '🗺️' },
  { key: 'patron', label: 'Patron', icon: '🎨' },
  { key: 'magnate', label: 'Magnate', icon: '💰' },
] as const;

export const SKILL_CATEGORIES = [
  { 
    key: 'piracy', 
    label: 'Piracy Skills', 
    icon: 'fas fa-skull-crossbones',
    skills: {
      'Sailing': 'fas fa-wind',
      'Rigging': 'fas fa-rope',
      'Carpentry': 'fas fa-hammer',
      'Patching': 'fas fa-tools',
      'Bilging': 'fas fa-tint',
      'Gunning': 'fas fa-bullseye',
      'Treasure Haul': 'fas fa-gem',
      'Duty Nav': 'fas fa-compass',
      'Battle Nav': 'fas fa-map-marked-alt',
      'Sword Fighting': 'fas fa-sword',
      'Rumble': 'fas fa-fist-raised'
    }
  },
  { 
    key: 'carousing', 
    label: 'Carousing Skills', 
    icon: 'fas fa-glass-cheers',
    skills: {
      'Drinking': 'fas fa-wine-bottle',
      'Hearts': 'fas fa-heart',
      'Spades': 'fas fa-spade',
      'Poker': 'fas fa-poker-chip',
      'Treasure Drop': 'fas fa-coins'
    }
  },
  { 
    key: 'crafting', 
    label: 'Crafting Skills', 
    icon: 'fas fa-cogs',
    skills: {
      'Distilling': 'fas fa-flask',
      'Alchemistry': 'fas fa-vial',
      'Shipwrightery': 'fas fa-ship',
      'Black Smithing': 'fas fa-fire',
      'Foraging': 'fas fa-leaf',
      'Weaving': 'fas fa-cut'
    }
  }
] as const;
