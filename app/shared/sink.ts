// Sink run cost split, from the Replit Sink Calc: the ship's doubloon cost turned
// into PoE, plus any PoE paid for the hull, shared by everyone who pays.
import type { ShipDef } from "./ships.js";

export interface SinkSplit {
  dubsInPoe: number;
  total: number;
  payers: number;
  each: number;
}

/**
 * @param hullPoe PoE spent on the ship besides doubloons (cloth, wood, iron, labour)
 * @param dubRate PoE per doubloon
 * @param unpaid pirates aboard who don't chip in (the sinkers themselves)
 * @param aboard how many pirates sail; defaults to a full ship
 */
export function splitSink(ship: ShipDef, hullPoe: number, dubRate: number, unpaid: number, aboard = ship.crew): SinkSplit {
  const dubsInPoe = Math.round(ship.dubCost * Math.max(0, dubRate));
  const total = Math.max(0, hullPoe) + dubsInPoe;
  const payers = Math.max(0, Math.min(aboard, ship.crew) - Math.max(0, unpaid));
  return { dubsInPoe, total, payers, each: payers > 0 ? Math.ceil(total / payers) : 0 };
}
