import { describe, expect, it } from "vitest";
import { findShip } from "../shared/ships";
import { DEFAULT_VOYAGE, bestDrink, crewFor, lpTable, planVoyage, rumAs } from "../shared/voyage";
import { freeToday, gameDay } from "../shared/schedule";

const lp = lpTable([
  { from: "Admiral Island", to: "Basset Island", lp: 5 },
  { from: "Admiral Island", to: "Isle of Kent", lp: 6 },
]);

describe("voyage math (same as the Replit calculator)", () => {
  it("adds leg lengths in either direction", () => {
    const r = planVoyage(findShip("sloop"), [
      { from: "Basset Island", to: "Admiral Island" },
      { from: "Admiral Island", to: "Isle of Kent" },
    ], lp, DEFAULT_VOYAGE);
    expect(r.totalLP).toBe(11);
    expect(r.unknownLegs).toBe(0);
    // 11 LP * 3.5 min = 38.5 sailing; 0.2 battles/LP -> 2.2 -> 3 battles * 8 min
    expect(r.minutes.total).toBe(Math.ceil(38.5 + 24));
    expect(r.battles.planned).toBe(3);
    // sloop fires once: 3 battles * 2 balls = 6, +30% -> 2
    expect(r.balls.total).toBe(8);
  });

  it("fills a ship with pirates when no bots are hired", () => {
    expect(crewFor(findShip("war-frigate"), 0, 0)).toEqual({ pirates: 75, swabbies: 0, mercs: 0, total: 75 });
  });

  it("puts mercenaries before swabbies", () => {
    const c = crewFor(findShip("sloop"), 100, 100);
    expect(c).toEqual({ pirates: 1, swabbies: 1, mercs: 5, total: 7 });
  });

  it("converts rum and picks the cheapest drink", () => {
    expect(rumAs(6, "Grog")).toBe(10);
    expect(rumAs(6, "Swill")).toBe(15);
    expect(bestDrink({ "Fine rum": 20, Grog: 10, Swill: 9 })?.drink).toBe("Grog");
  });
});

describe("puzzle schedule", () => {
  it("uses Pacific time for the game day", () => {
    // 2026-12-22 06:00 UTC is still Monday evening in California.
    expect(gameDay(new Date("2026-12-22T06:00:00Z"))).toBe(1);
    expect(freeToday(1).map((p) => p.name)).toContain("Weaving");
  });
});

import { splitSink } from "../shared/sink";

describe("sink split", () => {
  it("shares hull plus doubloons among paying jobbers", () => {
    const r = splitSink(findShip("sloop"), 10000, 3000, 1);
    expect(r.dubsInPoe).toBe(60000);
    expect(r.payers).toBe(6);
    expect(r.each).toBe(Math.ceil(70000 / 6));
  });
  it("never divides by zero", () => {
    expect(splitSink(findShip("sloop"), 0, 3000, 10).each).toBe(0);
  });
});

import { priceAgeText } from "../src/components/PriceAge";

describe("price age", () => {
  it("says plainly when prices are old", () => {
    const now = Date.parse("2026-12-22T22:00:00Z");
    const feb11 = Date.parse("2026-02-11T18:00:00Z") / 1000;
    const r = priceAgeText(feb11, now);
    expect(r.old).toBe(true);
    expect(r.text).toMatch(/Feb 11, 2026 \(314 days ago\)/);
    expect(priceAgeText(now / 1000 - 3600, now).old).toBe(false);
  });
});
