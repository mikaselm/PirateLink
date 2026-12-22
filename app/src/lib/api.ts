// Talks to PirateLink's own server. In the Android app, VITE_API_BASE points at the hosted server.
import type { PirateProfile } from "../../server/yoweb";
import { samplePirate } from "./sample";
import type { Island, PriceInfo, Route } from "../../server/yarrg";
import type { DoubloonRate } from "../../server/doubloons";
import type { TrophyList } from "../../server/trophies";
import emerald from "../data/emerald.json";

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "";
const DEMO = import.meta.env.VITE_DEMO === "1";

export class ApiError extends Error {}

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = `${BASE}/api/${path}?${new URLSearchParams(params)}`;
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch {
    throw new ApiError("Can't reach the PirateLink server right now.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Something went wrong (${res.status}).`);
  return body as T;
}

export function fetchPirate(ocean: string, name: string): Promise<PirateProfile> {
  if (DEMO) return new Promise((r) => setTimeout(() => r(samplePirate(name, ocean)), 300));
  return get("pirate", { ocean, name });
}

export type { PirateProfile, Island, Route, PriceInfo, DoubloonRate };

export interface OceanMap {
  islands: Island[];
  routes: Route[];
  /** True when Yarrg couldn't be reached and we used the copy bundled with the app. */
  offline: boolean;
}

/** Islands and sailing routes for an ocean. Falls back to the bundled Emerald copy. */
export async function fetchOceanMap(ocean: string): Promise<OceanMap> {
  if (!DEMO) {
    try {
      const [islands, routes] = await Promise.all([
        get<Island[]>("islands", { ocean }),
        get<Route[]>("routes", { ocean }),
      ]);
      return { islands, routes, offline: false };
    } catch (e) {
      if (ocean !== "emerald") throw e;
    }
  }
  if (ocean !== "emerald") throw new ApiError("Island data for this ocean needs the PirateLink server.");
  return { islands: emerald.islands.map((i) => ({ ...i, updated: null })), routes: emerald.routes, offline: true };
}

export function fetchPrices(ocean: string, island: string): Promise<PriceInfo> {
  if (DEMO) return Promise.reject(new ApiError("Prices show once the app is running with its server."));
  return get("prices", { ocean, island });
}

export function fetchTrophies(ocean: string, name: string): Promise<TrophyList> {
  if (DEMO) return Promise.reject(new ApiError("Trophies show once the app is running with its server."));
  return get("trophies", { ocean, name });
}

export function fetchDoubloonRate(): Promise<DoubloonRate> {
  if (DEMO) return Promise.reject(new ApiError("Live rate shows once the app is running with its server."));
  return get("doubloons", {});
}

/** URL of an in-game picture from YPPedia, served through our server's cache. */
export function gameImage(file: string): string {
  return `${BASE}/api/img/${encodeURIComponent(file.replace(/ /g, "_"))}`;
}
