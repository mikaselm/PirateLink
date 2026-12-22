import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isMissingPirate, parsePirate } from "../server/yoweb";

const html = readFileSync(new URL("./fixtures/pirate-sample.html", import.meta.url), "utf8");

describe("yoweb pirate page reader", () => {
  const p = parsePirate(html, "emerald", "Mikassa");

  it("reads all 22 skills by their pictures", () => {
    expect(Object.keys(p.skills)).toHaveLength(22);
    expect(p.skills.sailing.standing.name).toBe("Master");
    expect(p.skills.sailing.experience.level).toBe(5);
    expect(p.skills.foraging.experience.name).toBe("Transcendent");
  });

  it("tells duty and battle navigation apart", () => {
    expect(p.skills.dutynav.standing.name).toBe("Legendary");
    expect(p.skills.battlenav.standing.name).toBe("Proficient");
  });

  it("reads the four reputations", () => {
    expect(p.reputations.Conqueror?.name).toBe("Renowned");
    expect(p.reputations.Explorer?.level).toBe(4);
    expect(p.reputations.Patron?.name).toBe("Celebrated");
    expect(p.reputations.Magnate?.level).toBe(1);
  });

  it("finds crew and flag", () => {
    expect(p.crew?.name).toBe("Unevolved Atlanteans");
    expect(p.flag?.name).toBe("High Spirits");
  });

  it("notices a missing pirate", () => {
    expect(isMissingPirate("<p>No pirate by that name exists</p>")).toBe(true);
  });
});
