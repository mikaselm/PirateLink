// All game art lives in src/art and is bundled, so paths work in the web app,
// the Android app and the preview page alike.
const files = import.meta.glob("../art/**/*.{png,webp}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

/** URL for a file in src/art, e.g. art("puzzles/sailing.webp"). */
export function art(path: string): string {
  return files[`../art/${path}`] ?? "";
}
