// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createAppConfig } from "../../app/AppInstance.js";
import type { IndexComponentContext } from "../IndexComponent.js";
import type { ClientModuleLoaderHost } from "./client-module-loads.js";
import type { RscPayload } from "./shared.js";
import { deferred } from "../../tests/deferred.js";

const flight = vi.hoisted(() => ({
  createFromReadableStream: vi.fn(),
  createFromFetch: vi.fn(),
  callServer: undefined as
    | ((id: string, args: unknown[]) => Promise<unknown>)
    | undefined,
}));
const dom = vi.hoisted(() => ({
  hydrateRoot: vi.fn(),
  createRoot: vi.fn(),
}));

vi.mock("@vitejs/plugin-rsc/browser", () => ({
  createFromReadableStream: flight.createFromReadableStream,
  createFromFetch: flight.createFromFetch,
  setServerCallback: (callServer: typeof flight.callServer) => {
    flight.callServer = callServer;
  },
  createTemporaryReferenceSet: () => ({}),
  encodeReply: async () => "",
}));
vi.mock("rsc-html-stream/client", () => ({ rscStream: {} }));
vi.mock("react-dom/client", () => ({
  hydrateRoot: dom.hydrateRoot,
  createRoot: dom.createRoot,
}));

import { hydrate } from "./browser.js";

const host = globalThis as ClientModuleLoaderHost;
const payload: RscPayload = { root: null, context: {}, mount: "" };

function installLoader(loads: Record<string, Promise<unknown>>) {
  const loader = (id: string) => loads[id];
  host.__vite_rsc_client_require__ = loader;
  return loader;
}

function parsePayloadLoading(...ids: string[]) {
  flight.createFromReadableStream.mockImplementation(async () => {
    for (const id of ids) {
      host.__vite_rsc_client_require__!(id);
    }
    return payload;
  });
}

function listen(prevent: boolean) {
  const seen: unknown[] = [];
  const listener = (event: Event) => {
    seen.push((event as Event & { payload: unknown }).payload);
    if (prevent) {
      event.preventDefault();
    }
  };
  window.addEventListener("vite:preloadError", listener);
  return {
    seen,
    remove: () => window.removeEventListener("vite:preloadError", listener),
  };
}

const noEntry = { "": () => undefined };

describe("hydrate", () => {
  let cleanup: Array<() => void> = [];

  beforeEach(() => {
    flight.createFromReadableStream.mockReset();
    flight.createFromFetch.mockReset();
    dom.hydrateRoot.mockReset();
    dom.hydrateRoot.mockReturnValue({ render: vi.fn(), unmount: vi.fn() });
  });

  afterEach(() => {
    for (const fn of cleanup) {
      fn();
    }
    cleanup = [];
    delete host.__vite_rsc_client_require__;
  });

  it("hydrates once every started module load has finished", async () => {
    const loader = installLoader({ a: Promise.resolve({}) });
    parsePayloadLoading("a");
    await hydrate(noEntry);
    expect(dom.hydrateRoot).toHaveBeenCalledWith(
      document,
      expect.anything(),
      expect.anything(),
    );
    expect(host.__vite_rsc_client_require__).toBe(loader);
  });

  it("keeps the document, dispatches vite:preloadError and throws the import error", async () => {
    const error = new TypeError("Failed to fetch dynamically imported module");
    const loader = installLoader({
      a: Promise.reject(error),
      b: Promise.resolve({}),
    });
    parsePayloadLoading("a", "b");
    const events = listen(false);
    cleanup.push(events.remove);
    await expect(hydrate(noEntry)).rejects.toBe(error);
    expect(events.seen).toEqual([error]);
    expect(dom.hydrateRoot).not.toHaveBeenCalled();
    expect(host.__vite_rsc_client_require__).toBe(loader);
  });

  it("returns quietly when the event is prevented and falls back to full navigation", async () => {
    installLoader({ a: Promise.reject(new TypeError("blocked")) });
    parsePayloadLoading("a");
    const events = listen(true);
    cleanup.push(events.remove);
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });
    expect(dom.hydrateRoot).not.toHaveBeenCalled();

    flight.createFromFetch.mockResolvedValue(payload);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());
    const assign = vi
      .spyOn(window.location, "assign")
      .mockImplementation(() => {});
    cleanup.push(() => assign.mockRestore());
    await context!.navigate!("/about");
    expect(assign).toHaveBeenCalledWith(expect.stringMatching(/\/about$/));
  });

  it("exposes refresh, which fetches the current location and re-renders the root", async () => {
    installLoader({});
    parsePayloadLoading();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });
    const root = dom.hydrateRoot.mock.results[0]!.value;

    flight.createFromFetch.mockResolvedValue(payload);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());
    await context!.refresh!();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(root.render).toHaveBeenCalledTimes(1);
  });

  it("exposes invalidate, which drops prefetched payloads without fetching", async () => {
    installLoader({});
    parsePayloadLoading();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });

    flight.createFromFetch.mockResolvedValue(payload);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    await context!.prefetch!("/login");
    context!.invalidate!();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    await context!.navigate!("/login");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("applies the document's client state after app start and before hydration", async () => {
    installLoader({});
    flight.createFromReadableStream.mockResolvedValue({
      ...payload,
      state: { user: "ada" },
    });
    const order: string[] = [];
    dom.hydrateRoot.mockImplementation(() => {
      order.push("hydrate");
      return { render: vi.fn(), unmount: vi.fn() };
    });
    const entry = createAppConfig(() => null, {
      onAppStart: () => {
        order.push("start");
        return { base: "/" };
      },
      onClientState: async (_app, state) => {
        await Promise.resolve();
        order.push(`state:${JSON.stringify(state)}`);
      },
    });
    await hydrate({ "": () => ({ default: entry }) });
    expect(order).toEqual(["start", 'state:{"user":"ada"}', "hydrate"]);
  });

  it("renders only the newest payload when an earlier hook is still running", async () => {
    installLoader({});
    parsePayloadLoading();
    const order: string[] = [];
    const gate = deferred<void>();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
      onClientState: async (_app, state) => {
        if (state === "action") {
          await gate.promise;
        }
        order.push(`state:${state}`);
      },
    });
    const render = vi.fn((_tree: unknown) => {
      order.push("render");
    });
    dom.hydrateRoot.mockReturnValue({ render, unmount: vi.fn() });
    await hydrate({ "": () => ({ default: entry }) });
    order.length = 0;

    flight.createFromFetch
      .mockResolvedValueOnce({ ...payload, state: "action" })
      .mockResolvedValueOnce({ ...payload, state: "refresh" });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    const action = flight.callServer!("id", []);
    await new Promise((resolve) => setTimeout(resolve));
    expect(order).toEqual([]);

    await context!.refresh!();
    expect(order).toEqual(["state:refresh", "render"]);

    gate.resolve();
    await action;
    expect(order).toEqual(["state:refresh", "render", "state:action"]);
  });

  it("lets the state hook navigate without stalling the payload it is applying", async () => {
    installLoader({});
    parsePayloadLoading();
    const order: string[] = [];
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
      onClientState: async (_app, state) => {
        order.push(`state:${state}`);
        if (state === "signed-out") {
          await context!.navigate!("/login");
        }
      },
    });
    const render = vi.fn((_tree: unknown) => {
      order.push("render");
    });
    dom.hydrateRoot.mockReturnValue({ render, unmount: vi.fn() });
    await hydrate({ "": () => ({ default: entry }) });
    order.length = 0;

    flight.createFromFetch
      .mockResolvedValueOnce({ ...payload, state: "signed-out" })
      .mockResolvedValueOnce({ ...payload, state: "login" });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    const settled = await Promise.race([
      flight.callServer!("id", []).then(() => "settled"),
      new Promise((resolve) => setTimeout(() => resolve("stalled"), 100)),
    ]);
    expect(settled).toBe("settled");
    expect(order).toEqual(["state:signed-out", "state:login", "render"]);
  });

  it("drops prefetched payloads once a server action has been applied", async () => {
    installLoader({});
    parsePayloadLoading();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });

    flight.createFromFetch.mockResolvedValue(payload);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    await context!.prefetch!("/account");
    await flight.callServer!("id", []);
    await context!.navigate!("/account");
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it("waits for a flight whose then() returns nothing, as React's does", async () => {
    installLoader({});
    parsePayloadLoading();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });
    const root = dom.hydrateRoot.mock.results[0]!.value;

    const account = deferred<RscPayload>();
    const reactPromise = Object.create(Promise.prototype, {
      then: {
        value: (...handlers: Parameters<Promise<RscPayload>["then"]>) => {
          account.promise.then(...handlers);
        },
      },
    });
    flight.createFromFetch
      .mockReturnValueOnce(reactPromise)
      .mockResolvedValueOnce({ ...payload, root: "login" });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    const superseded = context!.navigate!("/account");
    await new Promise((resolve) => setTimeout(resolve));
    await context!.navigate!("/login");
    account.resolve({ ...payload, root: "account" });
    await superseded;

    const { signal } = fetchSpy.mock.calls[0]![1]!;
    expect(signal!.aborted).toBe(true);
    expect(root.render).toHaveBeenCalledTimes(1);
    expect(root.render.mock.calls[0]![0].props.children).toBe("login");
  });

  it("refetches a navigation still in flight when a server action is applied", async () => {
    installLoader({});
    parsePayloadLoading();
    let context: IndexComponentContext | undefined;
    const entry = createAppConfig(() => null, {
      onAppStart: (started) => {
        context = started;
        return { base: "/" };
      },
    });
    await hydrate({ "": () => ({ default: entry }) });
    const root = dom.hydrateRoot.mock.results[0]!.value;

    const beforeAction = deferred<RscPayload>();
    const afterAction = { ...payload, root: "after-action" };
    flight.createFromFetch
      .mockReturnValueOnce(beforeAction.promise)
      .mockResolvedValueOnce(payload)
      .mockResolvedValueOnce(afterAction);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    cleanup.push(() => fetchSpy.mockRestore());

    const navigation = context!.navigate!("/list");
    await flight.callServer!("id", []);
    beforeAction.resolve({ ...payload, root: "before-action" });
    await navigation;

    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(root.render).toHaveBeenCalledTimes(2);
    expect(root.render.mock.calls[1]![0].props.children).toBe("after-action");
  });

  it("routes a failed app entry import through the same gate", async () => {
    const error = new TypeError("entry chunk missing");
    installLoader({});
    parsePayloadLoading();
    const events = listen(false);
    cleanup.push(events.remove);
    await expect(hydrate({ "": () => Promise.reject(error) })).rejects.toBe(
      error,
    );
    expect(events.seen).toEqual([error]);
    expect(dom.hydrateRoot).not.toHaveBeenCalled();
  });

  it("restores the module loader when app start throws", async () => {
    const loader = installLoader({});
    parsePayloadLoading();
    const entry = createAppConfig(() => null, {
      onAppStart: () => {
        throw new Error("start failed");
      },
    });
    await expect(hydrate({ "": () => ({ default: entry }) })).rejects.toThrow(
      "start failed",
    );
    expect(host.__vite_rsc_client_require__).toBe(loader);
  });
});
