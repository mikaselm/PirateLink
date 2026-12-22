// Reads a pirate's public yoweb page and pulls out skills and reputations.
import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import { EXPERIENCE, REPUTATIONS, REPUTATION_RANKS, STANDINGS, findRank, type Rank } from "../shared/levels.js";
import { SKILLS, matchSkill, type SkillDef } from "../shared/skills.js";
import { findOcean } from "../shared/oceans.js";
import { FetchError, TtlCache, fetchText } from "./http.js";

export interface SkillReading {
  standing: Rank;
  experience: Rank;
}

export interface PirateProfile {
  name: string;
  ocean: string;
  url: string;
  crew: { name: string; url: string } | null;
  flag: { name: string; url: string } | null;
  reputations: Record<string, Rank | null>;
  skills: Record<string, SkillReading>; // keyed by skill key, see shared/skills.ts
  fetchedAt: string;
}

const PAIR = /([A-Za-z-]+)\s*\/\s*([A-Za-z-]+)/g;

function readPair(text: string): SkillReading | null {
  for (const m of text.matchAll(PAIR)) {
    const experience = findRank(EXPERIENCE, m[1]);
    const standing = findRank(STANDINGS, m[2]);
    if (experience && standing) return { experience, standing };
  }
  return null;
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** Text of an element with a space between each piece, so "Sailing" and "Broad/Master" in
 *  neighbouring cells don't run together into "SailingBroad/Master". */
function spacedText($: cheerio.CheerioAPI, el: AnyNode): string {
  const parts: string[] = [];
  const walk = (n: AnyNode) => {
    if (n.type === "text") parts.push((n as unknown as { data: string }).data);
    else if ("children" in n) (n.children as AnyNode[]).forEach(walk);
  };
  walk(el);
  void $;
  return clean(parts.join(" "));
}

export function pirateUrl(ocean: string, name: string): string {
  return `https://${ocean}.puzzlepirates.com/yoweb/pirate.wm?target=${encodeURIComponent(name)}&classic=true`;
}

export function isMissingPirate(html: string): boolean {
  return /no pirate by that name/i.test(html);
}

/** Pull skills, reputations, crew and flag out of a yoweb pirate page. */
export function parsePirate(html: string, ocean: string, name: string): PirateProfile {
  const $ = cheerio.load(html);
  const skills: Record<string, SkillReading> = {};

  // Innermost rows only: yoweb nests tables, so outer rows hold every skill at once.
  const rows = $("tr").filter((_, el) => $(el).find("tr").length === 0);

  rows.each((_, row) => {
    const $row = $(row);
    const text = spacedText($, row);
    const reading = readPair(text);
    if (!reading) return;
    let skill: SkillDef | null = null;
    $row.find("img").each((_, img) => {
      if (skill) return;
      const label = `${$(img).attr("alt") ?? ""} ${$(img).attr("title") ?? ""} ${$(img).attr("src") ?? ""}`;
      skill = matchSkill(label.replace(/[_./-]/g, " "));
    });
    if (!skill) skill = matchSkill(text.replace(PAIR, " "));
    const found = skill as SkillDef | null;
    if (found && !skills[found.key]) skills[found.key] = reading;
  });

  // Fallback: if rows gave too little, read the pairs in page order like the Replit version did.
  if (Object.keys(skills).length < 3) {
    const pairs: SkillReading[] = [];
    for (const m of spacedText($, $("body")[0] ?? $.root()[0]).matchAll(PAIR)) {
      const experience = findRank(EXPERIENCE, m[1]);
      const standing = findRank(STANDINGS, m[2]);
      if (experience && standing) pairs.push({ experience, standing });
    }
    if (pairs.length >= 3) {
      for (const key of Object.keys(skills)) delete skills[key];
      pairs.slice(0, SKILLS.length).forEach((p, i) => (skills[SKILLS[i].key] = p));
    }
  }

  const reputations: Record<string, Rank | null> = {};
  for (const rep of REPUTATIONS) {
    reputations[rep] = null;
    const img = $(`img[alt="${rep}" i], img[title="${rep}" i], img[src*="${rep.toLowerCase()}" i]`).first();
    if (!img.length) continue;
    const scopes: AnyNode[] = [img.closest("tr")[0], img.closest("td").next()[0], img.parent()[0]].filter(Boolean) as AnyNode[];
    for (const scope of scopes) {
      const words = spacedText($, scope).split(/\s+/);
      const hit = words.map((w) => findRank(REPUTATION_RANKS, w)).find(Boolean);
      if (hit) {
        reputations[rep] = hit;
        break;
      }
    }
  }

  const link = (pattern: string) => {
    const a = $(`a[href*="${pattern}"]`).first();
    if (!a.length) return null;
    const href = a.attr("href") ?? "";
    const url = href.startsWith("http") ? href : `https://${ocean}.puzzlepirates.com${href.startsWith("/") ? "" : "/yoweb/"}${href}`;
    return { name: clean(a.text()), url };
  };

  return {
    name,
    ocean,
    url: pirateUrl(ocean, name),
    crew: link("crew/info.wm"),
    flag: link("flag/info.wm"),
    reputations,
    skills,
    fetchedAt: new Date().toISOString(),
  };
}

const cache = new TtlCache<PirateProfile>(5 * 60 * 1000);

export async function getPirate(oceanKey: string, rawName: string): Promise<PirateProfile> {
  const ocean = findOcean(oceanKey);
  if (!ocean) throw new FetchError(`Unknown ocean "${oceanKey}"`, 400);
  const name = rawName.trim();
  if (!/^[A-Za-z][A-Za-z-]{0,19}$/.test(name)) throw new FetchError("That doesn't look like a pirate name", 400);

  const key = `${ocean.key}:${name.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return hit.value;

  const html = await fetchText(pirateUrl(ocean.key, name));
  if (isMissingPirate(html)) throw new FetchError(`No pirate named ${name} on ${ocean.name}`, 404);
  return cache.set(key, parsePirate(html, ocean.key, name)).value;
}
