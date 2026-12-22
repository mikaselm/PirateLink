// The 22 puzzles that show on a pirate's yoweb page, grouped like the game does.

export type SkillGroup = "piracy" | "carousing" | "crafting";

export interface SkillDef {
  key: string;
  name: string;
  group: SkillGroup;
  icon: string; // file in /art/puzzles
  /** Lower-case words that identify this skill in an image alt, src or row text. */
  match: string[];
}

export const SKILLS: SkillDef[] = [
  { key: "sailing", name: "Sailing", group: "piracy", icon: "sailing", match: ["sailing"] },
  { key: "rigging", name: "Rigging", group: "piracy", icon: "rigging", match: ["rigging"] },
  { key: "carpentry", name: "Carpentry", group: "piracy", icon: "carpentry", match: ["carpentry"] },
  { key: "patching", name: "Patching", group: "piracy", icon: "patching", match: ["patching"] },
  { key: "bilging", name: "Bilging", group: "piracy", icon: "bilge", match: ["bilging", "bilge"] },
  { key: "gunning", name: "Gunning", group: "piracy", icon: "gunning", match: ["gunning"] },
  { key: "treasurehaul", name: "Treasure Haul", group: "piracy", icon: "treasurehaul", match: ["treasure haul", "treasurehaul"] },
  { key: "dutynav", name: "Duty Navigation", group: "piracy", icon: "dnav", match: ["duty navigation", "navigating", "dutynav", "duty nav"] },
  { key: "battlenav", name: "Battle Navigation", group: "piracy", icon: "bnav", match: ["battle navigation", "battlenav", "battle nav"] },
  { key: "swordfight", name: "Sword Fighting", group: "piracy", icon: "swordfight", match: ["swordfight", "sword fight", "sword"] },
  { key: "rumble", name: "Rumble", group: "piracy", icon: "rumble", match: ["rumble", "brawl"] },

  { key: "drinking", name: "Drinking", group: "carousing", icon: "drinking", match: ["drinking"] },
  { key: "spades", name: "Spades", group: "carousing", icon: "spades", match: ["spades"] },
  { key: "hearts", name: "Hearts", group: "carousing", icon: "hearts", match: ["hearts"] },
  { key: "treasuredrop", name: "Treasure Drop", group: "carousing", icon: "treasuredrop", match: ["treasure drop", "treasuredrop"] },
  { key: "poker", name: "Poker", group: "carousing", icon: "poker", match: ["poker"] },

  { key: "distilling", name: "Distilling", group: "crafting", icon: "distilling", match: ["distilling"] },
  { key: "alchemistry", name: "Alchemistry", group: "crafting", icon: "alchemy", match: ["alchemistry", "alchemy"] },
  { key: "shipwrightery", name: "Shipwrightery", group: "crafting", icon: "shipwrightery", match: ["shipwright"] },
  { key: "blacksmithing", name: "Blacksmithing", group: "crafting", icon: "blacksmith", match: ["blacksmith"] },
  { key: "foraging", name: "Foraging", group: "crafting", icon: "foraging", match: ["foraging"] },
  { key: "weaving", name: "Weaving", group: "crafting", icon: "weaving", match: ["weaving"] },
];

export const GROUP_LABELS: Record<SkillGroup, string> = {
  piracy: "Piracy",
  carousing: "Carousing",
  crafting: "Crafting",
};

/**
 * Find which skill a bit of text names. Battle navigation is checked before duty
 * navigation, because "navigation" alone would match both.
 */
export function matchSkill(text: string): SkillDef | null {
  const t = text.toLowerCase();
  if (!t.trim()) return null;
  const ordered = [...SKILLS].sort((a, b) => (a.key === "battlenav" ? -1 : b.key === "battlenav" ? 1 : 0));
  for (const s of ordered) {
    if (s.match.some((m) => t.includes(m))) return s;
  }
  return null;
}
