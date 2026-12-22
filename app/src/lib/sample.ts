// Made-up profile used only in the preview build (VITE_DEMO=1), so the look can be
// checked without the game sites. Not real standings.
import { EXPERIENCE, REPUTATION_RANKS, STANDINGS } from "@shared/levels";
import { SKILLS } from "@shared/skills";
import type { PirateProfile } from "../../server/yoweb";

export function samplePirate(name: string, ocean: string): PirateProfile {
  const skills: PirateProfile["skills"] = {};
  SKILLS.forEach((s, i) => {
    skills[s.key] = {
      standing: STANDINGS[(i * 4 + 2) % 9],
      experience: EXPERIENCE[(i * 5 + 3) % 14],
    };
  });
  return {
    name,
    ocean,
    url: "",
    crew: { name: "Unevolved Atlanteans", url: "" },
    flag: { name: "High Spirits", url: "" },
    reputations: {
      Conqueror: REPUTATION_RANKS[5],
      Explorer: REPUTATION_RANKS[3],
      Patron: REPUTATION_RANKS[6],
      Magnate: REPUTATION_RANKS[1],
    },
    skills,
    fetchedAt: new Date().toISOString(),
  };
}
