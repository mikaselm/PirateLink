// Voyage supply math, carried over from the Replit route calculator (utils/calc.ts).
import type { ShipDef } from "./ships.js";

export interface Leg { from: string; to: string }
export interface RouteLP { from: string; to: string; lp: number }

export interface VoyageSettings {
  minutesPerBattle: number; // default 8
  ballsPerBattle: number; // default 2, doubled for ships that fire twice
  battlesPerLP: number; // default 0.2
  swabbiePercent: number; // 0 to 100
  mercPercent: number; // 0 to 100
}

export const DEFAULT_VOYAGE: VoyageSettings = {
  minutesPerBattle: 8,
  ballsPerBattle: 2,
  battlesPerLP: 0.2,
  swabbiePercent: 100,
  mercPercent: 0,
};

// Rum use per hour (YPPedia): pirates 1, swabbies 0.6, mercenaries 1 fine rum and 1.6 rum spice.
const RUM = { pirate: 1.0, swabbie: 0.6, merc: 1.0 };
const MERC_SPICE_PER_HOUR = 1.6;
const MERC_SPICE_TO_HIRE = 5;
const SAFETY = 0.3; // 30% extra rum and balls for losses

export function lpTable(routes: RouteLP[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of routes) {
    m.set(`${r.from}|${r.to}`, r.lp);
    m.set(`${r.to}|${r.from}`, r.lp);
  }
  return m;
}

export function neighbours(routes: RouteLP[]): Record<string, string[]> {
  const g: Record<string, string[]> = {};
  for (const r of routes) {
    (g[r.from] ??= []).push(r.to);
    (g[r.to] ??= []).push(r.from);
  }
  for (const k of Object.keys(g)) g[k].sort();
  return g;
}

export interface Crew { pirates: number; swabbies: number; mercs: number; total: number }

/** With any bots hired, assume 1 pirate and fill the rest with bots (mercenaries first). Otherwise a full ship of pirates. */
export function crewFor(ship: ShipDef, swabbiePercent: number, mercPercent: number): Crew {
  const wantSwab = Math.floor((swabbiePercent / 100) * ship.maxSwabbies);
  const wantMerc = Math.floor((mercPercent / 100) * ship.maxMercs);
  if (wantSwab + wantMerc < 1) return { pirates: ship.crew, swabbies: 0, mercs: 0, total: ship.crew };
  const slots = ship.crew - 1;
  const mercs = Math.min(wantMerc, slots);
  const swabbies = Math.min(wantSwab, slots - mercs);
  return { pirates: 1, swabbies, mercs, total: 1 + swabbies + mercs };
}

export interface VoyageResult {
  totalLP: number;
  unknownLegs: number;
  minutes: { sailing: number; battles: number; total: number };
  hours: number;
  battles: { expected: number; planned: number };
  balls: { base: number; extra: number; total: number };
  crew: Crew;
  rum: { pirates: number; swabbies: number; mercs: number; base: number; extra: number; total: number };
  spice: { hire: number; use: number; total: number };
}

export function planVoyage(ship: ShipDef, legs: Leg[], lp: Map<string, number>, s: VoyageSettings): VoyageResult {
  let unknownLegs = 0;
  const totalLP = legs.reduce((sum, l) => {
    const d = lp.get(`${l.from}|${l.to}`);
    if (d === undefined) unknownLegs++;
    return sum + (d ?? 0);
  }, 0);

  const sailing = totalLP * ship.minSpeedLP * 3.5;
  const expected = totalLP * s.battlesPerLP;
  const planned = Math.ceil(expected);
  const battleMin = planned * s.minutesPerBattle;
  const total = Math.ceil(sailing + battleMin);
  const hours = total / 60;

  const baseBalls = Math.ceil(planned * s.ballsPerBattle * (ship.doubleShot ? 2 : 1));
  const extraBalls = Math.ceil(baseBalls * SAFETY);

  const crew = crewFor(ship, s.swabbiePercent, s.mercPercent);
  const rumP = Math.ceil(crew.pirates * RUM.pirate * hours);
  const rumS = Math.ceil(crew.swabbies * RUM.swabbie * hours);
  const rumM = Math.ceil(crew.mercs * RUM.merc * hours);
  const baseRum = rumP + rumS + rumM;
  const extraRum = Math.ceil(baseRum * SAFETY);
  // YPPedia: you need at least one rum per crew member aboard.
  const totalRum = Math.max(baseRum + extraRum, crew.total);

  const hire = crew.mercs * MERC_SPICE_TO_HIRE;
  const use = Math.ceil(crew.mercs * MERC_SPICE_PER_HOUR * hours);

  return {
    totalLP,
    unknownLegs,
    minutes: { sailing: Math.ceil(sailing), battles: battleMin, total },
    hours: +hours.toFixed(1),
    battles: { expected: +expected.toFixed(2), planned },
    balls: { base: baseBalls, extra: extraBalls, total: baseBalls + extraBalls },
    crew,
    rum: { pirates: rumP, swabbies: rumS, mercs: rumM, base: baseRum, extra: extraRum, total: totalRum },
    spice: { hire, use, total: hire + use },
  };
}

export type Drink = "Fine rum" | "Grog" | "Swill";

/** YPPedia: 6 fine rum = 10 grog = 15 swill. */
export function rumAs(fineRum: number, drink: Drink): number {
  if (drink === "Grog") return Math.ceil((fineRum * 10) / 6);
  if (drink === "Swill") return Math.ceil((fineRum * 15) / 6);
  return fineRum;
}

/** Cheapest drink per fine-rum's worth, from shop prices. */
export function bestDrink(prices: Partial<Record<Drink, number | null>>): { drink: Drink; perRum: number } | null {
  const options: { drink: Drink; perRum: number }[] = [];
  const add = (drink: Drink, price: number | null | undefined, factor: number) => {
    if (price && price > 0) options.push({ drink, perRum: price * factor });
  };
  add("Fine rum", prices["Fine rum"], 1);
  add("Grog", prices.Grog, 10 / 6);
  add("Swill", prices.Swill, 15 / 6);
  options.sort((a, b) => a.perRum - b.perRum);
  return options[0] ?? null;
}
