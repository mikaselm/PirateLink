// Settings saved on this device.
import { useEffect, useState } from "react";
import { DEFAULT_OCEAN } from "@shared/oceans";

export interface Settings {
  pirate: string;
  ocean: string;
}

const KEY = "piratelink.settings";
const DEFAULTS: Settings = { pirate: "Mikassa", ocean: DEFAULT_OCEAN };

function read(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

const listeners = new Set<(s: Settings) => void>();

export function saveSettings(next: Partial<Settings>) {
  const merged = { ...read(), ...next };
  localStorage.setItem(KEY, JSON.stringify(merged));
  listeners.forEach((l) => l(merged));
}

export function useSettings(): Settings {
  const [s, setS] = useState(read);
  useEffect(() => {
    listeners.add(setS);
    return () => void listeners.delete(setS);
  }, []);
  return s;
}
