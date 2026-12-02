import { describe, it, expect, vi } from "vitest";
import {
  createFlightNavigation,
  type FlightPromise,
} from "./flight-navigation.js";
import type { RscPayload } from "./shared.js";
import { deferred } from "../../tests/deferred.js";

const BASE = "https://app.test/";

function makePayload(id: string): RscPayload {
  return { root: id, context: {}, mount: "" };
}

function untilAborted(signal: AbortSignal): FlightPromise {
  return new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  });
}

function makeNav(
  fetchFlight: (url: URL, signal: AbortSignal) => FlightPromise,
  overrides: Partial<Parameters<typeof createFlightNavigation>[0]> = {},
) {
  const update = vi.fn<(payload: RscPayload, url: URL) => void>();
  const nav = createFlightNavigation({
    fetchFlight,
    update,
    resolveBase: () => BASE,
    ...overrides,
  });
  return { ...nav, update };
}

describe("createFlightNavigation", () => {
  it("navigate fetches and renders when nothing is prefetched", async () => {
    const payload = makePayload("about");
    const fetchFlight = vi.fn(async () => payload);
    const { navigate, update } = makeNav(fetchFlight);

    await navigate("/about");

    expect(fetchFlight).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(payload, expect.any(URL));
  });

  it("navigate reuses a prefetched flight without a second fetch", async () => {
    const payload = makePayload("about");
    const fetchFlight = vi.fn(async () => payload);
    const { navigate, prefetch, update } = makeNav(fetchFlight);

    await prefetch("/about");
    expect(update).not.toHaveBeenCalled();

    await navigate("/about");

    expect(fetchFlight).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(payload, expect.any(URL));
  });

  it("refresh drops every cached flight and renders a fresh one for the current location", async () => {
    const fetchFlight = vi.fn(async (url: URL) =>
      makePayload(`${url.pathname}#${fetchFlight.mock.calls.length}`),
    );
    const { navigate, prefetch, refresh, update } = makeNav(fetchFlight);

    await prefetch(BASE);
    await prefetch("/other");
    expect(fetchFlight).toHaveBeenCalledTimes(2);

    await refresh();

    expect(fetchFlight).toHaveBeenCalledTimes(3);
    expect(fetchFlight.mock.calls[2]![0].href).toBe(BASE);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(makePayload("/#3"), new URL(BASE));

    await navigate("/other");
    expect(fetchFlight).toHaveBeenCalledTimes(4);
  });

  it("refresh ignores and drops a prefetch still in flight", async () => {
    const pending = deferred<RscPayload>();
    const after = makePayload("after-save");
    const fetchFlight = vi
      .fn<(url: URL) => FlightPromise>()
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(after)
      .mockResolvedValueOnce(makePayload("next"));
    const { navigate, prefetch, refresh, update } = makeNav(fetchFlight);

    const warming = prefetch(BASE);
    const refreshing = refresh();
    expect(fetchFlight).toHaveBeenCalledTimes(2);

    pending.resolve(makePayload("before-save"));
    await Promise.all([warming, refreshing]);

    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(after, expect.any(URL));

    await navigate(BASE);
    expect(fetchFlight).toHaveBeenCalledTimes(3);
  });

  it("invalidate drops cached flights without fetching", async () => {
    const fetchFlight = vi.fn(async (url: URL) =>
      makePayload(`${url.pathname}#${fetchFlight.mock.calls.length}`),
    );
    const { navigate, prefetch, invalidate, update } = makeNav(fetchFlight);

    await prefetch("/login");
    invalidate();
    expect(fetchFlight).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();

    await navigate("/login");
    expect(fetchFlight).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenCalledWith(
      makePayload("/login#2"),
      expect.any(URL),
    );
  });

  it.each(["fetched", "prefetched"])(
    "invalidate aborts and restarts a navigate waiting for a %s flight",
    async (source) => {
      const signals: AbortSignal[] = [];
      const fresh = makePayload("signed-in");
      const fetchFlight = vi.fn((_url: URL, signal: AbortSignal) => {
        signals.push(signal);
        return signals.length === 1
          ? untilAborted(signal)
          : Promise.resolve(fresh);
      });
      const { navigate, prefetch, invalidate, update } = makeNav(fetchFlight);

      if (source === "prefetched") {
        prefetch("/account");
      }
      const navigation = navigate("/account");
      invalidate();
      await navigation;

      expect(signals.map((signal) => signal.aborted)).toEqual([true, false]);
      expect(update).toHaveBeenCalledTimes(1);
      expect(update).toHaveBeenCalledWith(fresh, new URL("/account", BASE));
    },
  );

  it("invalidate followed by navigate requests only the new location", async () => {
    const signals: AbortSignal[] = [];
    const login = makePayload("login");
    const fetchFlight = vi.fn((url: URL, signal: AbortSignal) => {
      signals.push(signal);
      return url.pathname === "/login"
        ? Promise.resolve(login)
        : untilAborted(signal);
    });
    const { navigate, prefetch, invalidate, update } = makeNav(fetchFlight);

    const warming = prefetch("/other");
    const left = navigate("/account");
    invalidate();
    await Promise.all([warming, left, navigate("/login")]);

    expect(fetchFlight.mock.calls.map(([url]) => url.pathname)).toEqual([
      "/other",
      "/account",
      "/login",
    ]);
    expect(signals.map((signal) => signal.aborted)).toEqual([
      true,
      true,
      false,
    ]);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(login, expect.any(URL));
  });

  it("a newer navigate aborts the one it supersedes", async () => {
    const signals: AbortSignal[] = [];
    const fetchFlight = vi.fn((_url: URL, signal: AbortSignal) => {
      signals.push(signal);
      return signals.length === 1
        ? untilAborted(signal)
        : Promise.resolve(makePayload("b"));
    });
    const { navigate, update } = makeNav(fetchFlight);

    await Promise.all([navigate("/a"), navigate("/b")]);

    expect(signals.map((signal) => signal.aborted)).toEqual([true, false]);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("never aborts a flight that has been handed to update", async () => {
    const signals: AbortSignal[] = [];
    const fetchFlight = vi.fn(async (_url: URL, signal: AbortSignal) => {
      signals.push(signal);
      return makePayload("page");
    });
    const { navigate, invalidate } = makeNav(fetchFlight);

    await navigate("/a");
    invalidate();
    await navigate("/b");

    expect(signals.map((signal) => signal.aborted)).toEqual([false, false]);
  });

  it("a navigate that is still the newest rejects when its fetch fails", async () => {
    const fetchFlight = vi.fn(async () => {
      throw new Error("offline");
    });
    const { navigate, update } = makeNav(fetchFlight);

    await expect(navigate("/account")).rejects.toThrow("offline");
    expect(update).not.toHaveBeenCalled();
  });

  it("dedupes concurrent prefetch calls for the same href", async () => {
    const d = deferred<RscPayload>();
    const fetchFlight = vi.fn(() => d.promise);
    const { prefetch } = makeNav(fetchFlight);

    const a = prefetch("/about");
    const b = prefetch("/about");
    expect(fetchFlight).toHaveBeenCalledTimes(1);

    d.resolve(makePayload("about"));
    await Promise.all([a, b]);

    expect(fetchFlight).toHaveBeenCalledTimes(1);
  });

  it("navigate reuses an in-flight prefetch instead of duplicating it", async () => {
    const d = deferred<RscPayload>();
    const fetchFlight = vi.fn(() => d.promise);
    const { navigate, prefetch, update } = makeNav(fetchFlight);

    const warming = prefetch("/about");
    const navigation = navigate("/about");
    expect(fetchFlight).toHaveBeenCalledTimes(1);

    const payload = makePayload("about");
    d.resolve(payload);
    await Promise.all([warming, navigation]);

    expect(fetchFlight).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(payload, expect.any(URL));
  });

  it("normalizes hrefs so a differing hash reuses the same flight", async () => {
    const payload = makePayload("about");
    const fetchFlight = vi.fn(async () => payload);
    const { navigate, prefetch } = makeNav(fetchFlight);

    await prefetch("/about#intro");
    await navigate("/about#details");

    expect(fetchFlight).toHaveBeenCalledTimes(1);
  });

  it("self-heals after a failed prefetch: the entry is evicted and navigate refetches", async () => {
    const good = makePayload("about");
    const fetchFlight = vi
      .fn<(url: URL) => FlightPromise>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(good);
    const { navigate, prefetch, update } = makeNav(fetchFlight);

    await expect(prefetch("/about")).resolves.toBeUndefined();
    expect(update).not.toHaveBeenCalled();

    await navigate("/about");

    expect(fetchFlight).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(good, expect.any(URL));
  });

  it("keeps the last-write-wins race guard: rapid navigations render only the latest, and superseded ones resolve even when their fetch fails", async () => {
    const dA = deferred<RscPayload>();
    const dB = deferred<RscPayload>();
    const dC = deferred<RscPayload>();
    const fetchFlight = vi
      .fn<(url: URL) => FlightPromise>()
      .mockReturnValueOnce(dA.promise)
      .mockReturnValueOnce(dB.promise)
      .mockReturnValueOnce(dC.promise);
    const { navigate, update } = makeNav(fetchFlight);

    const a = navigate("/a");
    const b = navigate("/b");
    const c = navigate("/c");

    const pb = makePayload("b");
    const pc = makePayload("c");
    dC.resolve(pc);
    dA.reject(new Error("offline"));
    dB.resolve(pb);
    await Promise.all([a, b, c]);

    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(pc, expect.any(URL));
  });

  it("expires cached flights after the ttl", async () => {
    let clock = 1000;
    const payload = makePayload("about");
    const fetchFlight = vi.fn(async () => payload);
    const { navigate, prefetch } = makeNav(fetchFlight, {
      ttl: 100,
      now: () => clock,
    });

    await prefetch("/about");
    clock += 500;
    await navigate("/about");

    expect(fetchFlight).toHaveBeenCalledTimes(2);
  });

  it("bounds the cache and evicts the oldest entry", async () => {
    const fetchFlight = vi.fn(async (url: URL) => makePayload(url.pathname));
    const { navigate, prefetch } = makeNav(fetchFlight, { maxEntries: 2 });

    await prefetch("/a");
    await prefetch("/b");
    await prefetch("/c");
    expect(fetchFlight).toHaveBeenCalledTimes(3);

    await navigate("/a");
    expect(fetchFlight).toHaveBeenCalledTimes(4);

    await navigate("/b");
    expect(fetchFlight).toHaveBeenCalledTimes(4);
  });

  it("a stale failed prefetch does not evict a newer entry re-stored for the same href", async () => {
    const stale = deferred<RscPayload>();
    const reused = makePayload("about-fresh");
    const fetchFlight = vi
      .fn<(url: URL) => FlightPromise>()
      .mockReturnValueOnce(stale.promise)
      .mockResolvedValueOnce(reused)
      .mockResolvedValue(makePayload("about-unexpected"));
    const { navigate, prefetch, update } = makeNav(fetchFlight);

    prefetch("/about");
    const firstNav = navigate("/about");
    await prefetch("/about");

    stale.reject(new Error("stale"));
    await firstNav.catch(() => {});

    await navigate("/about");

    expect(fetchFlight).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(reused, expect.any(URL));
  });
});
