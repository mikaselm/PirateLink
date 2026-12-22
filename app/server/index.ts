// PirateLink server: serves the app and reads game data on its behalf.
// It only reads public pages (yoweb, Yarrg, Mantid's doubloon page); it holds no keys and no accounts.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FetchError } from "./http.js";
import { getPirate } from "./yoweb.js";
import { getIslands, getPrices, getRoutes } from "./yarrg.js";
import { getDoubloonRate } from "./doubloons.js";
import { yppediaImage } from "./yppedia.js";
import { getTrophies } from "./trophies.js";

const app = express();
app.disable("x-powered-by");

// The Android app loads from its own origin, so allow cross-origin reads of the API.
app.use("/api", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  // Game data should be read fresh each time a screen loads; pictures set their own caching.
  if (!req.path.startsWith("/img/")) res.setHeader("Cache-Control", "no-store");
  next();
});

const wrap =
  (fn: (req: express.Request) => Promise<unknown>) =>
  async (req: express.Request, res: express.Response) => {
    try {
      res.json(await fn(req));
    } catch (e) {
      const status = e instanceof FetchError ? e.status : 500;
      if (status >= 500) console.error(req.path, e);
      res.status(status).json({ error: (e as Error).message });
    }
  };

const q = (req: express.Request, key: string) => String(req.query[key] ?? "");

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/pirate", wrap((req) => getPirate(q(req, "ocean"), q(req, "name"))));
app.get("/api/trophies", wrap((req) => getTrophies(q(req, "ocean"), q(req, "name"))));
app.get("/api/islands", wrap((req) => getIslands(q(req, "ocean"))));
app.get("/api/routes", wrap((req) => getRoutes(q(req, "ocean"))));
app.get("/api/prices", wrap((req) => getPrices(q(req, "ocean"), q(req, "island"))));
app.get("/api/doubloons", wrap(() => getDoubloonRate()));

// In-game pictures, e.g. /api/img/Sloop_dock.png, served from our YPPedia copy.
app.get("/api/img/:file", async (req, res) => {
  try {
    const img = await yppediaImage(req.params.file);
    res.setHeader("Cache-Control", "public, max-age=2592000, immutable");
    res.type(img.type).sendFile(img.path);
  } catch (e) {
    res.status(e instanceof FetchError ? e.status : 500).end();
  }
});

if (process.env.NODE_ENV === "production") {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const web = path.resolve(here, "../dist");
  app.use(express.static(web, { maxAge: "7d", index: false }));
  app.get("*", (_req, res) => res.sendFile(path.join(web, "index.html")));
}

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`PirateLink server on http://localhost:${port}`));
