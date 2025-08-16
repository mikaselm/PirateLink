// calc.ts
export type Ship = "sloop" | "cutter" | "merchant" | "warBrig" | "warFrig";
export type Leg = { from: string; to: string };

export type Config = {
  minutesPerLP: Record<Ship, number>;
  battlesPerLP: number;
  battleDurationMin: number;
  cannonballsPerBattle: Record<Ship, number>;
  cannonballsPerLP: number;
  crewSizeByShip: Record<Ship, number>;
  rumUnitsPerCrewPerMinute: number;
  spiceUnitsPerCrewPerMinute: number;
};

export function pairMap(pairs?: {from:string;to:string;lp:number}[]) {
  const m = new Map<string, number>();
  if (!pairs) return m;
  for (const p of pairs) {
    m.set(`${p.from}→${p.to}`, p.lp);
    m.set(`${p.to}→${p.from}`, p.lp);
  }
  return m;
}

export function legLP(a: string, b: string, pairs: Map<string,number>, graph: Record<string,string[]>) {
  const k = `${a}→${b}`;
  if (pairs.has(k)) return pairs.get(k)!;
  if (!graph[a]?.includes(b)) throw new Error("Islands not adjacent");
  return 5; // temporary fallback
}

export function computeTotals(ship: Ship, legs: Leg[], cfg: Config, pairs: Map<string,number>, graph: Record<string,string[]>) {
  const totalLP = legs.reduce((sum, l) => sum + legLP(l.from, l.to, pairs, graph), 0);
  const baseMinutes = totalLP * cfg.minutesPerLP[ship];
  const expectedBattles = totalLP * cfg.battlesPerLP;
  const roundedBattles = Math.ceil(expectedBattles);
  const battleMinutes = roundedBattles * cfg.battleDurationMin;
  const totalMinutes = Math.ceil(baseMinutes + battleMinutes);

  const ammo = Math.ceil(roundedBattles * cfg.cannonballsPerBattle[ship] + totalLP * cfg.cannonballsPerLP);

  const crew = cfg.crewSizeByShip[ship];
  const rumUnits = Math.ceil(crew * cfg.rumUnitsPerCrewPerMinute * totalMinutes);
  const spiceUnits = Math.ceil(crew * cfg.spiceUnitsPerCrewPerMinute * totalMinutes);

  return {
    totalLP,
    time: { base: Math.ceil(baseMinutes), battles: battleMinutes, total: totalMinutes },
    battles: { expected: +expectedBattles.toFixed(2), rounded: roundedBattles },
    ammo: { cannonballs: ammo },
    supplies: { rumUnits, spiceUnits }
  };
}

export function bestDrink(prices: {rum?:number; grog?:number; swill?:number}, potency = {rum:1, grog:0.75, swill:0.5}) {
  const scores: Record<string, number> = {};
  for (const k of ["rum","grog","swill"] as const) {
    const price = prices[k];
    scores[k] = price && price > 0 ? potency[k] / price : 0;
  }
  const winner = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0]?.[0] ?? null;
  return { winner, scores };
}