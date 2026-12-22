// Rank ladders shown on yoweb pirate pages.

export interface Rank {
  level: number;
  name: string;
}

const ladder = (names: string[]): Rank[] => names.map((name, i) => ({ level: i + 1, name }));

/** 9 standing ranks (the fan gauge). */
export const STANDINGS = ladder([
  "Able", "Proficient", "Distinguished", "Respected", "Master",
  "Renowned", "Grand-Master", "Legendary", "Ultimate",
]);

/** 14 experience ranks (the rope gauge). */
export const EXPERIENCE = ladder([
  "Novice", "Neophyte", "Apprentice", "Narrow", "Broad", "Solid", "Weighty",
  "Expert", "Paragon", "Illustrious", "Sublime", "Revered", "Exalted", "Transcendent",
]);

/** 9 reputation ranks (the fan gauge). */
export const REPUTATION_RANKS = ladder([
  "Aspiring", "Obscure", "Rumored", "Noted", "Established",
  "Renowned", "Celebrated", "Eminent", "Illustrious",
]);

export const REPUTATIONS = ["Conqueror", "Explorer", "Patron", "Magnate"] as const;
export type ReputationName = (typeof REPUTATIONS)[number];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

export function findRank(ladderList: Rank[], name: string): Rank | null {
  const n = norm(name);
  return ladderList.find((r) => norm(r.name) === n) ?? null;
}
