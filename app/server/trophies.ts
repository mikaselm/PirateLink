// A pirate's trophies, read from their yoweb trophy page.
import * as cheerio from "cheerio";
import { findOcean } from "../shared/oceans.js";
import { FetchError, TtlCache, fetchText } from "./http.js";
import { isMissingPirate } from "./yoweb.js";

export interface TrophyList {
  pirate: string;
  ocean: string;
  url: string;
  trophies: string[];
  fetchedAt: string;
}

const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

function nameFromFile(src: string): string {
  const file = decodeURIComponent(src.split("/").pop() ?? "").replace(/\.(png|gif|jpe?g)$/i, "");
  return tidy(file.replace(/^Trophy-/i, "").replace(/_/g, " "));
}

/** Trophy names on the page, in page order, without repeats. */
export function parseTrophies(html: string): string[] {
  const $ = cheerio.load(html);
  const names: string[] = [];
  const add = (n: string) => {
    const t = tidy(n);
    if (t && t.length < 80 && !/^trophy$/i.test(t) && !names.includes(t)) names.push(t);
  };
  $("img").each((_, img) => {
    const src = $(img).attr("src") ?? "";
    if (!/troph/i.test(src)) return;
    add($(img).attr("title") || $(img).attr("alt") || nameFromFile(src));
  });
  return names;
}

const cache = new TtlCache<TrophyList>(10 * 60 * 1000);

export async function getTrophies(oceanKey: string, name: string): Promise<TrophyList> {
  const ocean = findOcean(oceanKey);
  if (!ocean) throw new FetchError(`Unknown ocean "${oceanKey}"`, 400);
  if (!/^[A-Za-z][A-Za-z-]{0,19}$/.test(name.trim())) throw new FetchError("That doesn't look like a pirate name", 400);
  const key = `${ocean.key}:${name.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return hit.value;
  const url = `https://${ocean.key}.puzzlepirates.com/yoweb/trophy/?pirate=${encodeURIComponent(name.trim())}&classic=false`;
  const html = await fetchText(url);
  if (isMissingPirate(html)) throw new FetchError(`No pirate named ${name} on ${ocean.name}`, 404);
  return cache.set(key, { pirate: name.trim(), ocean: ocean.key, url, trophies: parseTrophies(html), fetchedAt: new Date().toISOString() }).value;
}
