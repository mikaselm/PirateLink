// Ship facts, from the Replit version (YPPedia numbers).

export type GunSize = "small" | "medium" | "large";

export interface ShipDef {
  key: string;
  name: string;
  image: string; // file in /art/ships
  crew: number; // max pirates aboard
  maxSwabbies: number;
  maxMercs: number;
  gunSize: GunSize;
  doubleShot: boolean; // fires two balls per turn
  /** League-point speed factor; minutes per LP = minSpeedLP * 3.5 */
  minSpeedLP: number;
  /** Doubloons to build (used by the Sink splitter). */
  dubCost: number;
}

const s = (
  name: string, crew: number, maxSwabbies: number, maxMercs: number,
  gunSize: GunSize, doubleShot: boolean, minSpeedLP: number, dubCost: number,
): ShipDef => ({
  key: name.toLowerCase().replace(/ /g, "-"),
  name,
  image: name.toLowerCase().replace(/ /g, "-"),
  crew, maxSwabbies, maxMercs, gunSize, doubleShot, minSpeedLP, dubCost,
});

export const SHIPS: ShipDef[] = [
  s("Sloop", 7, 5, 5, "small", false, 1.0, 20),
  s("Cutter", 12, 10, 11, "small", false, 1.0, 30),
  s("Dhow", 12, 10, 10, "medium", false, 1.0, 32),
  s("Fanchuan", 12, 10, 10, "large", false, 1.0, 32),
  s("Longship", 15, 13, 13, "small", true, 1.25, 36),
  s("Baghlah", 18, 16, 16, "medium", true, 1.25, 38),
  s("Junk", 18, 16, 16, "large", false, 1.42, 38),
  s("Merchant Brig", 20, 18, 18, "medium", false, 1.25, 40),
  s("War Brig", 30, 22, 23, "medium", true, 1.25, 50),
  s("Merchant Galleon", 30, 28, 27, "large", false, 1.67, 60),
  s("War Galleon", 40, 32, 33, "large", true, 1.67, 60),
  s("Xebec", 45, 36, 37, "medium", true, 1.67, 55),
  s("War Frigate", 75, 54, 55, "large", true, 1.67, 75),
  s("Grand Frigate", 159, 75, 76, "large", true, 1.67, 100),
];

export function findShip(key: string): ShipDef {
  return SHIPS.find((x) => x.key === key) ?? SHIPS[0];
}
