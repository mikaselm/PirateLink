// Which puzzles are free on which day (game days run on Pacific time).
// Days: 0 = Sunday ... 6 = Saturday. Carried over from the Replit version.

export interface ScheduledPuzzle {
  name: string;
  icon: string; // file in /art/puzzles
  kind: "parlor" | "crafting";
  freeOn: number[];
}

export const SCHEDULE: ScheduledPuzzle[] = [
  { name: "Sword Fighting", icon: "swordfight", kind: "parlor", freeOn: [1, 4, 6] },
  { name: "Rumble", icon: "rumble", kind: "parlor", freeOn: [1, 4, 6] },
  { name: "Drinking", icon: "drinking", kind: "parlor", freeOn: [0, 3] },
  { name: "Hearts", icon: "hearts", kind: "parlor", freeOn: [2, 3] },
  { name: "Spades", icon: "spades", kind: "parlor", freeOn: [1, 4] },
  { name: "Poker", icon: "poker", kind: "parlor", freeOn: [0, 5] },
  { name: "Treasure Drop", icon: "treasuredrop", kind: "parlor", freeOn: [2, 5] },
  { name: "Distilling", icon: "distilling", kind: "crafting", freeOn: [5] },
  { name: "Alchemistry", icon: "alchemy", kind: "crafting", freeOn: [3] },
  { name: "Shipwrightery", icon: "shipwrightery", kind: "crafting", freeOn: [6] },
  { name: "Blacksmithing", icon: "blacksmith", kind: "crafting", freeOn: [0] },
  { name: "Foraging", icon: "foraging", kind: "crafting", freeOn: [2] },
  { name: "Weaving", icon: "weaving", kind: "crafting", freeOn: [1] },
];

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const GAME_TIME_ZONE = "America/Los_Angeles";

/** Day of week (0 to 6) in game time, for any moment. */
export function gameDay(now: Date = new Date()): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: GAME_TIME_ZONE, weekday: "long" }).format(now);
  return DAY_NAMES.indexOf(name);
}

export function freeToday(day: number): ScheduledPuzzle[] {
  return SCHEDULE.filter((p) => p.freeOn.includes(day));
}
