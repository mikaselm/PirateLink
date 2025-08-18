// calc.ts
export type Ship = "sloop" | "cutter" | "dhow" | "fanchuan" | "longship" | "baghlah" | "junk" | "merchantbrig" | "warbrig" | "merchantgalleon" | "wargalleon" | "xebec" | "warfrigate" | "grandfrigate";
export type Leg = { from: string; to: string };

export type Config = {
  minutesPerLP: Record<Ship, number>;
  battlesPerLP: number;
  battleDurationMin: number;
  cannonballsPerBattle: Record<Ship, number>;
  cannonballsPerLP: number;
  // YPPedia exact ship capacities
  maxCrewByShip: Record<Ship, number>;
  maxSwabbiesByShip: Record<Ship, number>;
  maxMercenariesByShip: Record<Ship, number>;
  // Rum consumption per hour based on YPPedia - varies by rank
  rumPerHour: {
    cabinPerson: number;
    pirate: number; 
    officer: number;
  };
  // Swabbie consumption (estimate - they consume less than pirates)
  swabbieRumPerHour: number;
  // Mercenary consumption per hour (from YPPedia: 1 fine rum + 1.6 rum spice per hour per mercenary)
  mercenaryRumPerHour: number;
  mercenaryRumSpicePerHour: number;
  mercenaryRumSpiceMinimum: number; // 5 rum spice per mercenary to hire
  // Safety margins
  rumSafetyMargin: number; // 30% extra for losses
  cannonballSafetyMargin: number; // 30% extra for losses
};

// Define ComputeResult type if it's not defined elsewhere
type ComputeResult = {
  totalLP: number;
  time: { base: number; battles: number; total: number; hours: number };
  battles: { expected: number; rounded: number };
  ammo: { 
    cannonballs: number;
    baseCannonballs: number;
    safetyMargin: number;
  };
  crew: {
    total: number;
    players: number;
    swabbies: number;
    mercenaries: number;
    playerRumConsumption: number;
    swabbieRumConsumption: number;
    mercenaryRumConsumption: number;
  };
  supplies: { 
    rumUnits: number;
    baseRumUnits: number;
    rumSafetyMargin: number;
    rumSpiceUnits: number;
    mercenaryRumSpiceMinimum: number;
  };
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

export function computeTotals(
  ship: Ship,
  legs: Leg[],
  cfg: Config,
  pairs: Map<string, number>,
  graph: Record<string, string[]>,
  swabbiePercent: number = 0,
  mercenaryPercent: number = 0
): ComputeResult {
  // Helper function to get distance (LP) between two islands
  const getDistance = (from: string, to: string): number => {
    // Convert display names to underscore format to match JSON data
    const formatForLookup = (name: string) => {
      return name
        .toLowerCase()
        .replace(/'/g, '') // Remove apostrophes
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .replace(/[^\w_]/g, '') // Remove special characters except underscores
        .replace(/__+/g, '_'); // Replace multiple underscores with single
    };

    const fromKey = formatForLookup(from);
    const toKey = formatForLookup(to);

    const key = `${fromKey}→${toKey}`;
    const reverseKey = `${toKey}→${fromKey}`;

    return pairs.get(key) || pairs.get(reverseKey) || 5; // Fallback to 5 LP if not found
  };

  // Calculate total LP using real distance data
  const totalLP = legs.reduce((sum, leg) => {
    const lpForLeg = getDistance(leg.from, leg.to);
    console.log(`Calc: ${leg.from} -> ${leg.to} = ${lpForLeg} LP`);
    return sum + lpForLeg;
  }, 0);

  const baseMinutes = totalLP * cfg.minutesPerLP[ship];
  const expectedBattles = totalLP * cfg.battlesPerLP;
  const roundedBattles = Math.ceil(expectedBattles);
  const battleMinutes = roundedBattles * cfg.battleDurationMin;
  const totalMinutes = Math.ceil(baseMinutes + battleMinutes);
  const totalHours = totalMinutes / 60;

  // Determine cannonballs per battle based on ship gun configuration
  // Single shot ships: 35 cannonballs per battle
  // Double shot ships: 60 cannonballs per battle
  const singleShotShips: Ship[] = ["sloop", "cutter", "dhow", "fanchuan", "longship", "baghlah", "junk"];
  const cannonballsPerBattle = singleShotShips.includes(ship) ? 35 : 60;
  
  const baseAmmo = Math.ceil(roundedBattles * cannonballsPerBattle + totalLP * cfg.cannonballsPerLP);
  const ammoSafetyMargin = Math.ceil(baseAmmo * cfg.cannonballSafetyMargin);
  const totalAmmo = baseAmmo + ammoSafetyMargin;

  // Calculate desired bot counts from percentages
  const desiredSwabbies = Math.floor((swabbiePercent / 100) * cfg.maxSwabbiesByShip[ship]);
  const desiredMercenaries = Math.floor((mercenaryPercent / 100) * cfg.maxMercenariesByShip[ship]);
  const totalDesiredBots = desiredSwabbies + desiredMercenaries;

  // Crew logic: Always assume ship is completely full
  const totalCapacity = cfg.maxCrewByShip[ship];
  let players, swabbies, mercenaries;

  if (totalDesiredBots >= 1) {
    // At least 1 bot hired - assume 1 pirate, fill rest with bots up to capacity
    players = 1;
    const availableBotSlots = totalCapacity - players;

    // Prioritize mercenaries, then fill with swabbies
    mercenaries = Math.min(desiredMercenaries, availableBotSlots);
    swabbies = Math.min(desiredSwabbies, availableBotSlots - mercenaries);
  } else {
    // No bots hired - fill ship entirely with pirates
    players = totalCapacity;
    mercenaries = 0;
    swabbies = 0;
  }

  // Rum consumption calculations
  const playerRumConsumption = Math.ceil(players * cfg.rumPerHour.pirate * totalHours);
  const swabbieRumConsumption = Math.ceil(swabbies * cfg.swabbieRumPerHour * totalHours);
  const mercenaryRumConsumption = Math.ceil(mercenaries * cfg.mercenaryRumPerHour * totalHours);

  // Mercenary rum spice requirements
  const mercenaryRumSpiceConsumption = Math.ceil(mercenaries * cfg.mercenaryRumSpicePerHour * totalHours);
  const mercenaryRumSpiceMinimum = mercenaries * cfg.mercenaryRumSpiceMinimum;

  // Base rum consumption
  const baseRumUnits = playerRumConsumption + swabbieRumConsumption + mercenaryRumConsumption;
  // Add 30% safety margin for rum losses
  const rumSafetyMargin = Math.ceil(baseRumUnits * cfg.rumSafetyMargin);
  const totalRumUnits = baseRumUnits + rumSafetyMargin;
  
  // Total rum spice needed = consumption during voyage + minimum required at end
  const totalRumSpiceUnits = mercenaryRumSpiceConsumption + mercenaryRumSpiceMinimum;

  // Crew minimum requirement: rum count must be at least equal to crew count (YPPedia rule)
  const totalCrew = players + swabbies + mercenaries;
  const minimumRumForCrew = Math.max(totalRumUnits, totalCrew);

  return {
    totalLP,
    time: { base: Math.ceil(baseMinutes), battles: battleMinutes, total: totalMinutes, hours: +totalHours.toFixed(1) },
    battles: { expected: +expectedBattles.toFixed(2), rounded: roundedBattles },
    ammo: { 
      cannonballs: totalAmmo,
      baseCannonballs: baseAmmo,
      safetyMargin: ammoSafetyMargin
    },
    crew: {
      total: players + swabbies + mercenaries,
      players,
      swabbies,
      mercenaries,
      playerRumConsumption,
      swabbieRumConsumption,
      mercenaryRumConsumption
    },
    supplies: { 
      rumUnits: minimumRumForCrew,
      baseRumUnits: baseRumUnits,
      rumSafetyMargin: rumSafetyMargin,
      rumSpiceUnits: totalRumSpiceUnits,
      mercenaryRumSpiceMinimum
    }
  };
}

export function bestDrink(prices: {rum?:number; grog?:number; swill?:number}, islandIsUninhabited: boolean) {
  // YPPedia equivalencies: 15 swill = 10 grog = 6 fine rum
  // So: 5 swill = 2 fine rum, and 5 grog = 3 fine rum
  // Effective price per fine rum unit:
  const effectivePrices: Record<string, number> = {};
  const analysis: Record<string, { price: number; effectiveness: number; costPerUnit: number }> = {};

  if (islandIsUninhabited) {
    return {
      winner: null,
      analysis: {},
      recommendation: "Uninhabited"
    };
  }

  if (prices.rum !== undefined && prices.rum !== null && prices.rum > 0) {
    effectivePrices.rum = prices.rum; // 1 fine rum = 1 fine rum
    analysis.rum = { price: prices.rum, effectiveness: 1, costPerUnit: prices.rum };
  }

  if (prices.grog !== undefined && prices.grog !== null && prices.grog > 0) {
    effectivePrices.grog = (prices.grog * 5) / 3; // 5 grog = 3 fine rum
    analysis.grog = { price: prices.grog, effectiveness: 0.6, costPerUnit: effectivePrices.grog };
  } else {
    analysis.grog = { price: NaN, effectiveness: 0.6, costPerUnit: NaN }; // Mark as not available
  }

  if (prices.swill !== undefined && prices.swill !== null && prices.swill > 0) {
    effectivePrices.swill = (prices.swill * 5) / 2; // 5 swill = 2 fine rum  
    analysis.swill = { price: prices.swill, effectiveness: 0.4, costPerUnit: effectivePrices.swill };
  } else {
    analysis.swill = { price: NaN, effectiveness: 0.4, costPerUnit: NaN }; // Mark as not available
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

  // Determine recommendation text
  let recommendation = "Enter prices to compare";
  if (winner) {
    recommendation = `${winner.charAt(0).toUpperCase() + winner.slice(1)} is the best deal`;
  } else if (!islandIsUninhabited) {
    // If island is inhabited but no drinks have valid prices
    recommendation = "No data";
  }

  return { 
    winner, 
    analysis,
    recommendation
  };
}