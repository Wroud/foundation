import type { RscPayload } from "./shared.js";

export type FlightPromise = Promise<RscPayload>;

export interface FlightNavigationOptions {
  fetchFlight: (url: URL, signal: AbortSignal) => FlightPromise;
  update: (payload: RscPayload, url: URL) => void | Promise<void>;
  resolveBase?: () => string;
  maxEntries?: number;
  ttl?: number;
  now?: () => number;
}

export interface FlightNavigation {
  navigate: (href?: string) => Promise<void>;
  prefetch: (href?: string) => Promise<void>;
  refresh: () => Promise<void>;
  invalidate: () => void;
}

const DEFAULT_MAX_ENTRIES = 8;
const DEFAULT_TTL = 30_000;

interface Flight {
  payload: FlightPromise;
  controller: AbortController;
}

interface CacheEntry {
  flight: Flight;
  expires: number;
}

export function createFlightNavigation(
  options: FlightNavigationOptions,
): FlightNavigation {
  const {
    fetchFlight,
    update,
    resolveBase = () => location.href,
    maxEntries = DEFAULT_MAX_ENTRIES,
    ttl = DEFAULT_TTL,
    now = Date.now,
  } = options;

  const cache = new Map<string, CacheEntry>();

  function resolve(href?: string): { url: URL; key: string } {
    const base = resolveBase();
    const url = new URL(href ?? base, base);
    const key = new URL(url.href);
    key.hash = "";
    return { url, key: key.href };
  }

  function request(url: URL): Flight {
    const controller = new AbortController();
    return { payload: fetchFlight(url, controller.signal), controller };
  }

  function read(key: string): Flight | undefined {
    const entry = cache.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expires <= now()) {
      cache.delete(key);
      return undefined;
    }
    return entry.flight;
  }

  function take(key: string): Flight | undefined {
    const flight = read(key);
    cache.delete(key);
    return flight;
  }

  function store(key: string, flight: Flight): void {
    cache.delete(key);
    cache.set(key, { flight, expires: now() + ttl });
    while (cache.size > maxEntries) {
      const oldest = cache.keys().next().value;
      if (oldest === undefined) {
        break;
      }
      cache.delete(oldest);
    }
    flight.payload.catch(() => {
      if (cache.get(key)?.flight === flight) {
        cache.delete(key);
      }
    });
  }

  let pending: Flight | undefined;

  async function navigate(href?: string): Promise<void> {
    const { url, key } = resolve(href);
    pending?.controller.abort();
    const flight = take(key) ?? request(url);
    pending = flight;
    await flight.payload.catch(() => {});
    if (pending !== flight) {
      return;
    }
    pending = undefined;
    if (flight.controller.signal.aborted) {
      return navigate(url.href);
    }
    await update(await flight.payload, url);
  }

  async function prefetch(href?: string): Promise<void> {
    const { url, key } = resolve(href);
    let flight = read(key);
    if (!flight) {
      flight = request(url);
      store(key, flight);
    }
    try {
      await flight.payload;
    } catch {
      return;
    }
  }

  function invalidate(): void {
    pending?.controller.abort();
    for (const { flight } of cache.values()) {
      flight.controller.abort();
    }
    cache.clear();
  }

  function refresh(): Promise<void> {
    invalidate();
    return navigate();
  }

  return { navigate, prefetch, refresh, invalidate };
}
