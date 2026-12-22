// Market prices, islands and sailing routes from Yarrg (yarrg.chiark.net).
// Yarrg publishes one small SQLite file per ocean. Every time the app asks, we check
// Yarrg for a newer file (asking only whether it changed), at most once every few
// minutes so repeated reloads don't hammer Yarrg.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { findOcean } from "../shared/oceans.js";
import { FetchError, fetchRaw } from "./http.js";

const CACHE_DIR = path.resolve(process.env.PIRATELINK_CACHE ?? ".cache");
const REFRESH_MS = 3 * 60 * 1000;

let sqlPromise: Promise<SqlJsStatic> | null = null;
function sql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    const require = createRequire(import.meta.url);
    const wasm = require.resolve("sql.js/dist/sql-wasm.wasm");
    sqlPromise = initSqlJs({ locateFile: () => wasm });
  }
  return sqlPromise;
}

interface Loaded { db: Database; checkedAt: number; fileTime: number }
const loaded = new Map<string, Loaded>();
const loading = new Map<string, Promise<Loaded>>();

function oceanName(key: string): string {
  const o = findOcean(key);
  if (!o) throw new FetchError(`Unknown ocean "${key}"`, 400);
  return o.name;
}

async function refresh(name: string, prev?: Loaded): Promise<Loaded> {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `OCEAN-${name}.db`);
  const url = `https://yarrg.chiark.net/RSYNC/OCEAN-${name}.db`;
  const haveFile = fs.existsSync(file);
  try {
    const headers: Record<string, string> = haveFile
      ? { "If-Modified-Since": fs.statSync(file).mtime.toUTCString() }
      : {};
    const res = await fetchRaw(url, 60000, headers);
    if (res.status !== 304) {
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    } else if (prev) {
      return { ...prev, checkedAt: Date.now() };
    }
  } catch (e) {
    // Keep using the copy we have if Yarrg is down.
    if (!haveFile) throw e;
    if (prev) return { ...prev, checkedAt: Date.now() };
  }
  const SQL = await sql();
  prev?.db.close();
  return { db: new SQL.Database(fs.readFileSync(file)), checkedAt: Date.now(), fileTime: fs.statSync(file).mtimeMs };
}

export async function openOcean(key: string): Promise<Database> {
  const name = oceanName(key);
  const cur = loaded.get(name);
  if (cur && Date.now() - cur.checkedAt < REFRESH_MS) return cur.db;
  let p = loading.get(name);
  if (!p) {
    p = refresh(name, cur).finally(() => loading.delete(name));
    loading.set(name, p);
  }
  const next = await p;
  loaded.set(name, next);
  return next.db;
}

function rows<T>(db: Database, query: string, params: (string | number)[] = []): T[] {
  const stmt = db.prepare(query);
  stmt.bind(params);
  const out: T[] = [];
  while (stmt.step()) out.push(stmt.getAsObject() as T);
  stmt.free();
  return out;
}

export interface Island {
  name: string;
  archipelago: string;
  /** Seconds since 1970 when market data for this island was last uploaded, if ever. */
  updated: number | null;
}

export async function getIslands(ocean: string): Promise<Island[]> {
  const db = await openOcean(ocean);
  return rows<{ name: string; archipelago: string; updated: number | null }>(
    db,
    `SELECT i.islandname AS name, i.archipelago AS archipelago, u.timestamp AS updated
       FROM islands i LEFT JOIN uploads u ON u.islandid = i.islandid
      ORDER BY i.islandname`,
  );
}

export interface Route { from: string; to: string; lp: number }

/** Direct sailing lanes and their length in league points. */
/** Seconds since 1970 of the newest price upload anywhere on the ocean. */
export function newestUpload(islands: Island[]): number | null {
  return islands.reduce<number | null>((max, i) => (i.updated && (!max || i.updated > max) ? i.updated : max), null);
}

export async function getRoutes(ocean: string): Promise<Route[]> {
  const db = await openOcean(ocean);
  const all = rows<Route>(
    db,
    `SELECT a.islandname AS "from", b.islandname AS "to", r.dist AS lp
       FROM routes r JOIN islands a ON a.islandid = r.aiid JOIN islands b ON b.islandid = r.biid`,
  );
  const seen = new Set<string>();
  return all.filter((r) => {
    const k = [r.from, r.to].sort().join("|");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Commodities the voyage planner cares about. */
export const VOYAGE_COMMODS = ["Fine rum", "Grog", "Swill", "Rum spice", "Small cannon balls", "Medium cannon balls", "Large cannon balls"];

export interface PriceInfo {
  island: string;
  updated: number | null;
  /** Lowest price a shop sells at, and how many it has. */
  sell: Record<string, { price: number; qty: number } | null>;
}

export async function getPrices(ocean: string, island: string): Promise<PriceInfo> {
  const db = await openOcean(ocean);
  const found = rows<{ islandid: number; updated: number | null }>(
    db,
    `SELECT i.islandid AS islandid, u.timestamp AS updated FROM islands i
       LEFT JOIN uploads u ON u.islandid = i.islandid WHERE i.islandname = ?`,
    [island],
  )[0];
  if (!found) throw new FetchError(`No island named ${island}`, 404);
  const marks = VOYAGE_COMMODS.map(() => "?").join(",");
  const best = rows<{ name: string; price: number; qty: number }>(
    db,
    `SELECT c.commodname AS name, MIN(s.price) AS price, SUM(s.qty) AS qty
       FROM sell s JOIN commods c ON c.commodid = s.commodid
      WHERE s.islandid = ? AND s.price > 0 AND c.commodname IN (${marks})
      GROUP BY c.commodname`,
    [found.islandid, ...VOYAGE_COMMODS],
  );
  const sell: PriceInfo["sell"] = Object.fromEntries(VOYAGE_COMMODS.map((n) => [n, null]));
  for (const b of best) sell[b.name] = { price: b.price, qty: b.qty };
  return { island, updated: found.updated, sell };
}
