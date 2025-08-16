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
  mercenariesPerShip: Record<Ship, number>;
  // Rum consumption per hour based on YPPedia - varies by rank
  rumPerHour: {
    cabinPerson: number;
    pirate: number; 
    officer: number;
  };
  // Mercenary consumption per hour (from YPPedia: 1 fine rum + 1.6 rum spice per hour per mercenary)
  mercenaryRumPerHour: number;
  mercenaryRumSpicePerHour: number;
  mercenaryRumSpiceMinimum: number; // 5 rum spice per mercenary to hire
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

export function computeTotals(ship: Ship, legs: Leg[], cfg: Config, pairs: Map<string,number>, graph: Record<string,string[]>, mercenaries: number = 0) {
  const totalLP = legs.reduce((sum, l) => sum + legLP(l.from, l.to, pairs, graph), 0);
  const baseMinutes = totalLP * cfg.minutesPerLP[ship];
  const expectedBattles = totalLP * cfg.battlesPerLP;
  const roundedBattles = Math.ceil(expectedBattles);
  const battleMinutes = roundedBattles * cfg.battleDurationMin;
  const totalMinutes = Math.ceil(baseMinutes + battleMinutes);
  const totalHours = totalMinutes / 60;

  const ammo = Math.ceil(roundedBattles * cfg.cannonballsPerBattle[ship] + totalLP * cfg.cannonballsPerLP);

  // Crew rum consumption (assuming mixed rank crew - using pirate rank as baseline)
  const crew = cfg.crewSizeByShip[ship];
  const crewRumConsumption = Math.ceil(crew * cfg.rumPerHour.pirate * totalHours);
  
  // Mercenary consumption
  const mercenaryRumConsumption = Math.ceil(mercenaries * cfg.mercenaryRumPerHour * totalHours);
  const mercenaryRumSpiceConsumption = Math.ceil(mercenaries * cfg.mercenaryRumSpicePerHour * totalHours);
  const mercenaryRumSpiceMinimum = mercenaries * cfg.mercenaryRumSpiceMinimum;
  
  // Total consumption
  const totalRumUnits = crewRumConsumption + mercenaryRumConsumption;
  const totalRumSpiceUnits = Math.max(mercenaryRumSpiceConsumption, mercenaryRumSpiceMinimum);

  return {
    totalLP,
    time: { base: Math.ceil(baseMinutes), battles: battleMinutes, total: totalMinutes, hours: +totalHours.toFixed(1) },
    battles: { expected: +expectedBattles.toFixed(2), rounded: roundedBattles },
    ammo: { cannonballs: ammo },
    crew: {
      size: crew,
      rumConsumption: crewRumConsumption
    },
    mercenaries: {
      count: mercenaries,
      rumConsumption: mercenaryRumConsumption,
      rumSpiceConsumption: mercenaryRumSpiceConsumption,
      rumSpiceMinimum: mercenaryRumSpiceMinimum
    },
    supplies: { 
      rumUnits: totalRumUnits, 
      rumSpiceUnits: totalRumSpiceUnits 
    }
  };
}

export function bestDrink(prices: {rum?:number; grog?:number; swill?:number}) {
  // YPPedia equivalencies: 15 swill = 10 grog = 6 fine rum
  // So: 5 swill = 2 fine rum, and 5 grog = 3 fine rum
  // Effective price per fine rum unit:
  const effectivePrices: Record<string, number> = {};
  const analysis: Record<string, { price: number; effectiveness: number; costPerUnit: number }> = {};
  
  if (prices.rum && prices.rum > 0) {
    effectivePrices.rum = prices.rum; // 1 fine rum = 1 fine rum
    analysis.rum = { price: prices.rum, effectiveness: 1, costPerUnit: prices.rum };
  }
  
  if (prices.grog && prices.grog > 0) {
    effectivePrices.grog = (prices.grog * 5) / 3; // 5 grog = 3 fine rum
    analysis.grog = { price: prices.grog, effectiveness: 0.6, costPerUnit: effectivePrices.grog };
  }
  
  if (prices.swill && prices.swill > 0) {
    effectivePrices.swill = (prices.swill * 5) / 2; // 5 swill = 2 fine rum  
    analysis.swill = { price: prices.swill, effectiveness: 0.4, costPerUnit: effectivePrices.swill };
  }

  // Find the cheapest effective price
  let winner: string | null = null;
  let bestPrice = Infinity;
  
  for (const [drink, price] of Object.entries(effectivePrices)) {
    if (price < bestPrice) {
      bestPrice = price;
      winner = drink;
    }
  }

  return { 
    winner, 
    analysis,
    recommendation: winner ? `${winner.charAt(0).toUpperCase() + winner.slice(1)} is the best deal` : "Enter prices to compare"
  };
}