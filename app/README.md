# PirateLink 2

A fresh, light rebuild of PirateLink, the Puzzle Pirates companion, in the original Replit look.
Free, no ads, makes no money.

## Screens

- **Home:** game time, today's free puzzles, the weekly schedule.
- **Pirate:** reputation and skills as fan gauges with the sword pointer, experience as the rope gauge, and trophies.
- **Pillage:** pick a ship, crew mix and route; get time, battles, cannonballs, rum and rum spice, plus shop prices at the start island.
- **Sink:** doubloon rate and each jobber's share of a sink run.
- **Settings** (gear, top right): your pirate and ocean, and credits.

## How it's put together

- `src/`: the app (React + Vite). Only custom art ships with it (gauges, sword, rope frames, scrolls, background, puzzle icons): about 1.2 MB.
- `server/`: a small Express server that reads game data for the app. It holds no keys and no accounts.
  - Pirate pages and trophies from yoweb (`emerald.puzzlepirates.com/yoweb/...`).
  - Islands, routes and prices from Yarrg's per-ocean database, refreshed at most hourly.
  - Doubloon rate from Mantid's page (ypp.mantid.org), used with permission.
  - In-game pictures (ships, trophies) from YPPedia, saved once on the server.
- `shared/`: game facts and math used by both (ranks, skills, ships, schedule, voyage and sink math).
- `android/`: Capacitor wrapper, app ID `com.mikassa.piratelink`.

## Run it

```
npm install
npm run dev        # app on http://localhost:5173, server on :3001
npm test
```

Production: `npm run build`, then `npm start` (serves the app and the API on `PORT`, default 3001).
Cached game data goes in `.cache/` (or `PIRATELINK_CACHE`).

## Android

The phone app needs the server running somewhere it can reach. Build with that address:

```
VITE_API_BASE=https://your-server npm run build
npx cap sync android
npx cap open android   # then build in Android Studio
```

## Preview build

`VITE_DEMO=1 npm run build` makes a build that uses a made-up pirate, for checking the look without the game sites.

## Credits

Puzzle Pirates and its in-game pictures belong to Grey Havens. Game pictures from YPPedia, market data from Yarrg,
trophy images and doubloon rates courtesy of Mantid, who helped build the first PirateLink.
