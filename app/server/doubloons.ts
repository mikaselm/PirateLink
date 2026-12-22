// Doubloon exchange rate, read from Mantid's page (ypp.mantid.org/doubloons/).
// Mantid helped with PirateLink's early work and gave permission to use his data.
import * as cheerio from "cheerio";
import { FetchError, TtlCache, fetchText } from "./http.js";

export interface DoubloonRate {
  buy: number | null; // PoE someone pays per doubloon (best buy offer)
  sell: number | null; // PoE someone asks per doubloon (best sell offer)
  source: string;
  fetchedAt: string;
}

const SOURCE = "https://ypp.mantid.org/doubloons/";

const num = (s: string) => Number(s.replace(/[^\d]/g, ""));
const plausible = (n: number) => n >= 100 && n <= 100000;

/**
 * Finds buy and sell prices on the page. It looks for a table row or line that
 * names "buy" or "sell" and has a PoE-sized number in it, so small layout changes
 * don't break it.
 */
export function parseDoubloonPage(html: string): { buy: number | null; sell: number | null } {
  const $ = cheerio.load(html);
  const found: { buy: number | null; sell: number | null } = { buy: null, sell: null };
  const lines: string[] = [];
  $("tr, p, li, div").each((_, el) => {
    if ($(el).children("tr, p, li, div").length) return;
    // Join cells with spaces so "2,905" and "1,000" in next-door cells stay apart.
    const cells = $(el).children("td, th");
    const text = cells.length ? cells.map((_, c) => $(c).text()).get().join(" ") : $(el).text();
    lines.push(text.replace(/\s+/g, " ").trim());
  });
  for (const line of lines) {
    const lower = line.toLowerCase();
    const numbers = (line.match(/\d[\d,]*/g) ?? []).map(num).filter(plausible);
    if (!numbers.length) continue;
    if (found.buy === null && /\bbuy/.test(lower)) found.buy = numbers[0];
    if (found.sell === null && /\bsell/.test(lower)) found.sell = numbers[0];
  }
  return found;
}

const cache = new TtlCache<DoubloonRate>(15 * 60 * 1000, 1);

export async function getDoubloonRate(): Promise<DoubloonRate> {
  const hit = cache.get("rate");
  if (hit) return hit.value;
  const { buy, sell } = parseDoubloonPage(await fetchText(SOURCE));
  if (buy === null && sell === null) throw new FetchError("Couldn't find doubloon prices on Mantid's page");
  return cache.set("rate", { buy, sell, source: SOURCE, fetchedAt: new Date().toISOString() }).value;
}
