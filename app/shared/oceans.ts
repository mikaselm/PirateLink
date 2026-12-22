// Oceans that still answer on puzzlepirates.com. Edit this one list to add or drop one.
export interface Ocean {
  key: string; // subdomain, e.g. emerald.puzzlepirates.com
  name: string; // as Yarrg names it, e.g. OCEAN-Emerald.db
}

export const OCEANS: Ocean[] = [
  { key: "emerald", name: "Emerald" },
  { key: "meridian", name: "Meridian" },
  { key: "cerulean", name: "Cerulean" },
  { key: "obsidian", name: "Obsidian" },
];

export const DEFAULT_OCEAN = "emerald";

export function findOcean(key: string | null | undefined): Ocean | null {
  return OCEANS.find((o) => o.key === (key ?? "").toLowerCase()) ?? null;
}
