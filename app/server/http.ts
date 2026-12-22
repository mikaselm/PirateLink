// Small helpers for reading other sites from the server, with a timeout and a short cache.

const UA = "PirateLink/2.0 (Puzzle Pirates companion)";

export class FetchError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

export async function fetchText(url: string, timeoutMs = 15000): Promise<string> {
  const res = await fetchRaw(url, timeoutMs);
  return res.text();
}

export async function fetchRaw(url: string, timeoutMs = 15000, headers: Record<string, string> = {}): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, ...headers }, signal: ctrl.signal });
    if (!res.ok && res.status !== 304) throw new FetchError(`${new URL(url).host} answered ${res.status}`);
    return res;
  } catch (e) {
    if (e instanceof FetchError) throw e;
    const why = (e as Error).name === "AbortError" ? "took too long to answer" : "could not be reached";
    throw new FetchError(`${new URL(url).host} ${why}`);
  } finally {
    clearTimeout(timer);
  }
}

interface Entry<T> { at: number; value: T }

/** Tiny time-based cache so repeat taps don't hit the game sites again. */
export class TtlCache<T> {
  private map = new Map<string, Entry<T>>();
  constructor(private ttlMs: number, private max = 200) {}

  get(key: string): Entry<T> | undefined {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (Date.now() - e.at > this.ttlMs) {
      this.map.delete(key);
      return undefined;
    }
    return e;
  }

  set(key: string, value: T): Entry<T> {
    if (this.map.size >= this.max) this.map.delete(this.map.keys().next().value as string);
    const e = { at: Date.now(), value };
    this.map.set(key, e);
    return e;
  }
}
