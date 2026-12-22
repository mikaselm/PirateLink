// Talks to PirateLink's own server. In the Android app, VITE_API_BASE points at the hosted server.
import type { PirateProfile } from "../../server/yoweb";
import { samplePirate } from "./sample";

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "";
const DEMO = import.meta.env.VITE_DEMO === "1";

export class ApiError extends Error {}

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = `${BASE}/api/${path}?${new URLSearchParams(params)}`;
  let res: Response;
  try {
    res = await fetch(url);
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

export type { PirateProfile };

/** URL of an in-game picture from YPPedia, served through our server's cache. */
export function gameImage(file: string): string {
  return `${BASE}/api/img/${encodeURIComponent(file.replace(/ /g, "_"))}`;
}
