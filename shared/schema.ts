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

// Ship types and their specifications (corrected from YPPedia)
export const SHIP_TYPES = [
  { name: 'Sloop', pirates: 7, sails: 3, carp: 2, bilge: 2, guns: 1, gunSize: 'small', shots: 4, mass: 13500, volume: 20250, maxMercs: 6, minSpeedLP: 5.0, maxSpeedLP: 1.0 },
  { name: 'Cutter', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 2, gunSize: 'small', shots: 8, mass: 40500, volume: 60750, maxMercs: 10, minSpeedLP: 5.0, maxSpeedLP: 1.0 },
  { name: 'Dhow', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 1, gunSize: 'medium', shots: 4, mass: 13500, volume: 20250, maxMercs: 10, minSpeedLP: 5.0, maxSpeedLP: 1.0 },
  { name: 'Fanchuan', pirates: 12, sails: 5, carp: 3, bilge: 2, guns: 1, gunSize: 'large', shots: 4, mass: 13500, volume: 20250, maxMercs: 10, minSpeedLP: 5.0, maxSpeedLP: 1.0 },
  { name: 'Longship', pirates: 15, sails: 5, carp: 3, bilge: 3, guns: 3, gunSize: 'small', shots: 12, mass: 13500, volume: 20250, maxMercs: 13, minSpeedLP: 5.0, maxSpeedLP: 1.25 },
  { name: 'Baghlah', pirates: 18, sails: 6, carp: 4, bilge: 4, guns: 3, gunSize: 'medium', shots: 12, mass: 18000, volume: 27000, maxMercs: 16, minSpeedLP: 5.0, maxSpeedLP: 1.25 },
  { name: 'Merchant Brig', pirates: 20, sails: 6, carp: 9, bilge: 6, guns: 2, gunSize: 'medium', shots: 8, mass: 90000, volume: 135000, maxMercs: 18, minSpeedLP: 5.0, maxSpeedLP: 1.25 },
  { name: 'Junk', pirates: 18, sails: 6, carp: 4, bilge: 4, guns: 3, gunSize: 'large', shots: 12, mass: 18000, volume: 27000, maxMercs: 16, minSpeedLP: 5.0, maxSpeedLP: 1.42 },
  { name: 'War Brig', pirates: 30, sails: 9, carp: 6, bilge: 4, guns: 4, gunSize: 'medium', shots: 16, mass: 54000, volume: 81000, maxMercs: 23, minSpeedLP: 5.0, maxSpeedLP: 1.25 },
  { name: 'Merchant Galleon', pirates: 30, sails: 9, carp: 14, bilge: 14, guns: 3, gunSize: 'large', shots: 12, mass: 270000, volume: 405000, maxMercs: 28, minSpeedLP: 5.0, maxSpeedLP: 1.67 },
  { name: 'War Galleon', pirates: 40, sails: 12, carp: 8, bilge: 7, guns: 6, gunSize: 'large', shots: 24, mass: 90000, volume: 135000, maxMercs: 32, minSpeedLP: 5.0, maxSpeedLP: 1.67 },
  { name: 'Xebec', pirates: 45, sails: 14, carp: 9, bilge: 8, guns: 6, gunSize: 'medium', shots: 24, mass: 121500, volume: 182250, maxMercs: 36, minSpeedLP: 5.0, maxSpeedLP: 1.67 },
  { name: 'War Frigate', pirates: 75, sails: 18, carp: 18, bilge: 12, guns: 6, gunSize: 'large', shots: 24, mass: 216000, volume: 324000, maxMercs: 54, minSpeedLP: 5.0, maxSpeedLP: 1.67 },
  { name: 'Grand Frigate', pirates: 159, sails: 30, carp: 24, bilge: 16, guns: 6, gunSize: 'large', shots: 24, mass: 540000, volume: 810000, maxMercs: 75, minSpeedLP: 5.0, maxSpeedLP: 1.67 }
] as const;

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

// Trophy data structure based on YPPedia categorization
export const TROPHY_CATEGORIES = {
  blockade: {
    name: "Blockade Trophies",
    trophies: [
      "Battered Hat",
      "Weathered Helm", 
      "Flag Bearer",
      "Color Guard",
      "Old Glory", 
      "Victory Banner"
    ]
  },
  maneuverTokens: {
    name: "Maneuver Tokens",
    trophies: [
      "Bilge Token",
      "Carp Token", 
      "Patch Token",
      "Rig Token",
      "Sail Token"
    ]
  },
  flotillas: {
    name: "Flotillas",
    trophies: [
      "Flotilla Token"
    ]
  },
  frays: {
    name: "Frays", 
    trophies: [
      "Fray Token"
    ]
  },
  pillaging: {
    name: "Pillaging",
    trophies: [
      "Expeditions",
      "Brigand King Hunter",
      "Greedy Brigand Hunter",
      "Skeletal Amulet",
      "PVP Champion",
      "Pillaging Master"
    ]
  },
  sinking: {
    name: "Sinking",
    trophies: [
      "Ship Sinker"
    ]
  },
  seaMonsterHunts: {
    name: "Sea Monster Hunts",
    trophies: [
      "Atlantis Explorer",
      "Cursed Isles Explorer", 
      "Haunted Seas Explorer",
      "Kraken Hunter"
    ]
  },
  jollyRoger: {
    name: "Order of the Jolly Roger",
    trophies: [
      "Jolly Roger"
    ]
  },
  missions: {
    name: "Missions",
    trophies: [
      "Mission Master"
    ]
  },
  reputation: {
    name: "Reputation",
    trophies: [
      "Ultimate Conqueror",
      "Ultimate Explorer", 
      "Ultimate Patron",
      "Ultimate Magnate"
    ]
  },
  standardizedPuzzles: {
    name: "Standardized Puzzle Trophies",
    trophies: [
      "Ultimate Sailor",
      "Ultimate Rigger",
      "Ultimate Carpenter", 
      "Ultimate Bilger",
      "Ultimate Gunner",
      "Ultimate Treasure Hauler",
      "Ultimate Navigator",
      "Ultimate Battle Navigator",
      "Ultimate Swordfighter",
      "Ultimate Rumbler",
      "Ultimate Drinker",
      "Ultimate Hearts Player",
      "Ultimate Spades Player", 
      "Ultimate Poker Player",
      "Ultimate Treasure Dropper",
      "Ultimate Distiller",
      "Ultimate Alchemist",
      "Ultimate Shipwright",
      "Ultimate Blacksmith",
      "Ultimate Forager",
      "Ultimate Weaver",
      "Ultimate Crafter"
    ]
  },
  otherPuzzles: {
    name: "Other Puzzle Trophies", 
    trophies: [
      "Incredible Sailor",
      "Incredible Rigger",
      "Incredible Carpenter",
      "Incredible Bilger", 
      "Incredible Gunner",
      "Incredible Treasure Hauler",
      "Incredible Navigator",
      "Incredible Battle Navigator",
      "Incredible Swordfighter",
      "Incredible Rumbler"
    ]
  },
  gameDesign: {
    name: "Game Design",
    trophies: [
      "Game Designer"
    ]
  },
  miscellaneous: {
    name: "Miscellaneous",
    trophies: [
      "Forum Moderator",
      "Ocean Master",
      "Ye Olde Skull",
      "Beta Tester"
    ]
  },
  trinketTrading: {
    name: "Trinket Trading",
    trophies: [
      "Trinket Trader"
    ]
  },
  historical: {
    name: "Historical",
    trophies: [
      "Halloween 2007",
      "Holiday 2007", 
      "Olympic 2008",
      "Halloween 2008",
      "Holiday 2008",
      "Halloween 2009",
      "Holiday 2009", 
      "Olympic 2010",
      "Halloween 2010",
      "Holiday 2010",
      "Summer 2011",
      "Halloween 2011",
      "Holiday 2011",
      "Olympic 2012", 
      "Holiday 2012",
      "Holiday 2014",
      "Holiday 2015",
      "Olympic 2016",
      "Holiday 2016",
      "Halloween 2017",
      "Holiday 2017",
      "Halloween 2018", 
      "Holiday 2018",
      "Halloween 2019",
      "Holiday 2019",
      "Halloween 2020",
      "Holiday 2020",
      "Halloween 2021",
      "Holiday 2021",
      "Halloween 2022",
      "Holiday 2022",
      "Halloween 2023", 
      "Holiday 2023",
      "Holiday 2024"
    ]
  }
} as const;

export interface TrophyData {
  name: string;
  imageUrl: string;
  isEarned: boolean;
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
