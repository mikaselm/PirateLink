// Game images (ships, trophies, items) come from YPPedia instead of being shipped
// with the app. The server fetches each one once and keeps a copy on disk.
import fs from "node:fs";
import path from "node:path";
import { FetchError, fetchRaw } from "./http.js";

const DIR = path.resolve(process.env.PIRATELINK_CACHE ?? ".cache", "yppedia");
const SAFE_NAME = /^[\w'().,!&+-]{1,120}\.(png|gif|jpe?g)$/i;
const TYPES: Record<string, string> = { png: "image/png", gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg" };

const inFlight = new Map<string, Promise<string>>();

/** Path on disk of a cached YPPedia file, fetching it first if needed. */
export async function yppediaImage(file: string): Promise<{ path: string; type: string }> {
  const name = file.replace(/ /g, "_");
  if (!SAFE_NAME.test(name)) throw new FetchError("Not a picture name", 400);
  const local = path.join(DIR, name);
  const type = TYPES[name.split(".").pop()!.toLowerCase()];
  if (fs.existsSync(local)) return { path: local, type };

  let p = inFlight.get(name);
  if (!p) {
    p = (async () => {
      const res = await fetchRaw(`https://yppedia.puzzlepirates.com/Special:FilePath/${encodeURIComponent(name)}`, 20000);
      const ct = res.headers.get("content-type") ?? "";
      if (!ct.startsWith("image/")) throw new FetchError(`YPPedia has no picture called ${name}`, 404);
      fs.mkdirSync(DIR, { recursive: true });
      fs.writeFileSync(local, Buffer.from(await res.arrayBuffer()));
      return local;
    })().finally(() => inFlight.delete(name));
    inFlight.set(name, p);
  }
  return { path: await p, type };
}
