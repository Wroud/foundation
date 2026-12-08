import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createBuilder, createServer, type ViteDevServer } from "vite";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import type { SsgRequestOptions, SsgRuntime } from "./react/rsc/server-rsc.js";

const fixture = fileURLToPath(
  new URL("../test-fixtures/middleware", import.meta.url),
);

describe.each(["development", "production"])("HTTP middleware (%s)", (mode) => {
  let server: ViteDevServer | undefined;
  let runtime: SsgRuntime | undefined;
  let base: string;
  let handler: SsgRuntime["handler"];

  beforeAll(async () => {
    const configFile = path.join(fixture, "vite.config.ts");
    if (mode === "development") {
      server = await createServer({
        configFile,
        logLevel: "silent",
        server: { port: 0 },
      });
      await server.listen();
      const address = server.httpServer!.address();
      if (!address || typeof address === "string")
        throw new Error("No server port");
      base = `http://localhost:${address.port}`;
      handler = (request) => fetch(request);
    } else {
      const nodeEnv = process.env["NODE_ENV"];
      process.env["NODE_ENV"] = "production";
      try {
        const builder = await createBuilder({ configFile, logLevel: "silent" });
        await builder.buildApp();
      } finally {
        process.env["NODE_ENV"] = nodeEnv;
      }
      const entry = await import(
        pathToFileURL(path.join(fixture, "dist-rsc/index.js")).href
      );
      runtime = entry.runtime;
      handler = entry.default;
      expect(handler).toBe(runtime!.handler);
      base = "http://localhost";
    }
  }, 120_000);

  afterAll(async () => {
    await server?.close();
    await runtime?.dispose();
  });

  function request(
    route: string,
    init?: RequestInit,
    options?: SsgRequestOptions,
  ) {
    return handler(new Request(base + route, init), options);
  }

  it.each(["/", "/index.rsc"])(
    "runs the first middleware outermost for %s",
    async (route) => {
      const response = await request(route);
      expect(response.headers.get("x-enter")).toBe("outer, inner");
      expect(response.headers.get("x-exit")).toBe("inner, outer");
      expect(response.headers.get("content-type")).toContain(
        route.endsWith(".rsc") ? "text/x-component" : "text/html",
      );
      expect(await response.text()).toContain("data-testid");
    },
  );

  it("short-circuits before parsing, actions, and startup", async () => {
    const before = await (await request("/counts")).json();
    const response = await request("/blocked.rsc", {
      method: "POST",
      headers: { "x-block": "1" },
      body: "invalid action",
    });
    expect(response.status).toBe(401);
    expect(await response.text()).toBe("blocked");
    expect(await (await request("/counts")).json()).toEqual(before);
  });

  it.each([false, true])(
    "replaces the downstream URL and headers (RSC: %s)",
    async (rsc) => {
      const response = await request("/rewrite", {
        headers: rsc ? { rsc: "1" } : {},
      });
      expect(response.headers.get("x-context")).toBe("replacement");
      if (!rsc) {
        expect(response.headers.get("x-ssr-href")).toBe(base + "/replaced");
        expect(response.headers.get("x-ssr-id")).toBe("replacement");
      }
      expect(await response.text()).toContain("/replaced");
    },
  );

  it("modifies downstream response headers and status", async () => {
    const response = await request("/decorate");
    expect(response.status).toBe(202);
    expect(response.headers.get("x-exit")).toBe("inner, outer");
    expect(await response.text()).toContain("/decorate");
  });

  it.each(["/shared", "/shared.rsc"])(
    "writes the href declared by onResponse for %s",
    async (route) => {
      const href = base + "/shared?declared=1";
      const response = await request(route + "?utm_source=probe");
      const body = await response.text();
      expect(body).toContain(href);
      expect(body).not.toContain("probe");
      if (!route.endsWith(".rsc")) {
        expect(response.headers.get("x-ssr-href")).toBe(href);
      }
    },
  );

  it("writes the href declared by onResponse for a server action", async () => {
    const html = await (await request("/shared")).text();
    const actionId = html.match(/name="\$ACTION_ID_([^"]+)"/)?.[1];
    expect(actionId).toBeTruthy();
    const response = await request("/shared.rsc?utm_source=probe", {
      method: "POST",
      headers: { "rsc-action": actionId! },
      body: "[]",
    });
    const body = await response.text();
    expect(response.status).toBe(200);
    expect(body).toContain(base + "/shared?declared=1");
    expect(body).not.toContain("probe");
  });

  it.each(["/plain", "/plain.rsc"])(
    "writes the request URL by default for %s",
    async (route) => {
      const body = await (await request(route + "?utm_source=probe")).text();
      expect(body).toContain("/plain?utm_source=probe");
    },
  );

  it.each(["/startup-error", "/invalid.rsc"])(
    "catches downstream errors at %s",
    async (route) => {
      const response = await request(
        route,
        route.endsWith(".rsc")
          ? { method: "POST", body: "invalid" }
          : undefined,
      );
      expect(response.status).toBe(503);
      expect(await response.text()).toContain(
        route.endsWith(".rsc") ? "missing the action id" : "startup failed",
      );
    },
  );

  it.each(["/", "/index.rsc"])(
    "carries no client state for %s when the rsc entry returns none",
    async (route) => {
      const response = await request(route);
      expect(response.headers.get("x-ssr-user") ?? "").toBe("");
      const body = await response.text();
      expect(body).not.toMatch(/\\?"state\\?":/);
      expect(body).not.toContain("client-user");
    },
  );

  it("starts the SSR pass from the client state and writes it into the document", async () => {
    const response = await request("/", { headers: { "x-user": "ada" } });
    expect(response.headers.get("x-ssr-user")).toBe("ada");
    const html = await response.text();
    expect(html).toMatch(/data-testid="client-user"[^>]*>ada</);
    expect(html).toContain(String.raw`\"state\":{\"user\":\"ada\"}`);
  });

  it("carries the client state on flight responses", async () => {
    const response = await request("/index.rsc", {
      headers: { "x-user": "ada" },
    });
    expect(await response.text()).toContain('"state":{"user":"ada"}');
  });

  it("keeps client state from closing the script that carries it", async () => {
    const user = "</script><script>alert(1)</script>";
    const response = await request("/", { headers: { "x-user": user } });
    expect(response.headers.get("x-ssr-user")).toBe(user);
    const html = await response.text();
    expect(html).not.toContain(user);
    expect(html).toContain("alert(1)");
  });

  it("stops both apps when the client state hook fails", async () => {
    const before = await (await request("/counts")).json();
    const response = await request("/", { headers: { "x-user": "boom" } });
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("client state failed");
    const after = await (await request("/counts")).json();
    expect(after.starts - before.starts).toBe(1);
    expect(after.stops - before.stops).toBe(1);
    expect(after.ssrStarts - before.ssrStarts).toBe(1);
    expect(after.ssrStops - before.ssrStops).toBe(1);
  });

  it("cleans up each rendered application when its stream finishes", async () => {
    const before = await (await request("/counts")).json();
    await (await request("/cleanup.rsc")).text();
    const after = await (await request("/counts")).json();
    expect(after.starts - before.starts).toBe(1);
    expect(after.stops - before.stops).toBe(1);
  });

  it("isolates asynchronous startup and RSC render context across concurrent requests", async () => {
    const [first, second] = await Promise.all([
      request("/first.rsc", { headers: { "x-id": "first" } }),
      request("/second.rsc", { headers: { "x-id": "second" } }),
    ]);
    expect(first.headers.get("x-context")).toBe("first");
    expect(second.headers.get("x-context")).toBe("second");
    const [a, b] = await Promise.all([first.text(), second.text()]);
    expect(a).toContain('"children":"first"');
    expect(a).not.toContain('"children":"second"');
    expect(b).toContain('"children":"second"');
    expect(b).not.toContain('"children":"first"');
  });

  it.each([false, true])(
    "returns readable chunks before downstream rendering finishes (RSC: %s)",
    async (rsc) => {
      const id = rsc ? "stream-rsc" : "stream-html";
      const responsePromise = request("/slow", {
        headers: { "x-id": id, ...(rsc ? { rsc: "1" } : {}) },
      });
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const chunk = responsePromise.then(async (response) => {
          const reader = response.body!.getReader();
          const first = await reader.read();
          return { reader, first };
        });
        const { reader, first } = await Promise.race([
          chunk,
          new Promise<never>((_, reject) => {
            timer = setTimeout(
              () => reject(new Error("Response was buffered")),
              5000,
            );
          }),
        ]);
        expect(first.done).toBe(false);
        expect(first.value!.length).toBeGreaterThan(0);
        await request("/release?id=" + id);
        const chunks = [first.value!];
        for (;;) {
          const next = await reader.read();
          if (next.done) break;
          chunks.push(next.value);
        }
        const body = chunks
          .map((part) => new TextDecoder().decode(part))
          .join("");
        expect(body).toContain(id);
        expect(body).toContain("slow");
      } finally {
        clearTimeout(timer);
        await request("/release?id=" + id);
      }
    },
  );

  if (mode === "production") {
    it("forwards per-request options after replacement without concurrent leakage", async () => {
      const id = "settled";
      let resolved = false;
      const pending = request(
        "/rewrite?target=/slow",
        { headers: { "x-id": id } },
        { cspNonce: "nonce-first", settled: true, locals: { visitor: "ada" } },
      ).then((response) => {
        resolved = true;
        return response;
      });
      const other = await request("/rewrite", undefined, {
        cspNonce: "nonce-second",
        locals: { visitor: "bob" },
      });
      expect(other.headers.get("x-visitor")).toBe("bob");
      expect(other.headers.get("x-nonce")).toBe("nonce-second");
      expect(other.headers.get("x-ssr-nonce")).toBe("nonce-second");
      expect(await other.text()).toContain('nonce="nonce-second"');
      expect(resolved).toBe(false);
      await request("/release?id=replacement");
      const response = await pending;
      expect(response.headers.get("x-visitor")).toBe("ada");
      expect(response.headers.get("x-nonce")).toBe("nonce-first");
      expect(response.headers.get("x-ssr-nonce")).toBe("nonce-first");
      const html = await response.text();
      expect(html).toContain('nonce="nonce-first"');
      expect(html).not.toContain('data-testid="fallback"');
      expect(html).toContain('data-testid="slow"');
    });

    it("forwards request options to a replacement RSC request", async () => {
      const response = await request(
        "/rewrite",
        { headers: { rsc: "1" } },
        {
          cspNonce: "nonce-flight",
          settled: true,
          locals: { visitor: "ada", secret: "host-secret" },
        },
      );
      expect(response.headers.get("x-nonce")).toBe("nonce-flight");
      expect(response.headers.get("x-visitor")).toBe("ada");
      const body = await response.text();
      expect(body).toContain('"cspNonce":"nonce-flight"');
      expect(body).not.toContain("host-secret");
    });

    it("writes the href declared by onResponse when prerendering", async () => {
      const href = base + "/shared?declared=1";
      const result = await runtime!.handleSsg(
        new Request(base + "/shared?utm_source=probe"),
      );
      expect(result.headers.get("x-ssr-href")).toBe(href);
      const bodies = await Promise.all([
        new Response(result.html).text(),
        new Response(result.rsc).text(),
      ]);
      for (const body of bodies) {
        expect(body).toContain(href);
        expect(body).not.toContain("probe");
      }
    });

    it("writes the client state into prerendered output", async () => {
      const result = await runtime!.handleSsg(
        new Request(base + "/prerender", { headers: { "x-user": "ada" } }),
      );
      expect(result.headers.get("x-ssr-user")).toBe("ada");
      const [html, rsc] = await Promise.all([
        new Response(result.html).text(),
        new Response(result.rsc).text(),
      ]);
      expect(html).toContain(String.raw`\"state\":{\"user\":\"ada\"}`);
      expect(rsc).toContain('"state":{"user":"ada"}');
    });

    it("stops both apps when the client state hook fails while prerendering", async () => {
      const before = await (await request("/counts")).json();
      await expect(
        runtime!.handleSsg(
          new Request(base + "/prerender", { headers: { "x-user": "boom" } }),
        ),
      ).rejects.toThrow("client state failed");
      const after = await (await request("/counts")).json();
      expect(after.starts - before.starts).toBe(1);
      expect(after.stops - before.stops).toBe(1);
      expect(after.ssrStarts - before.ssrStarts).toBe(1);
      expect(after.ssrStops - before.ssrStops).toBe(1);
    });

    it("keeps prerendering outside the middleware boundary", async () => {
      const result = await runtime!.handleSsg(
        new Request(base + "/prerender", { headers: { "x-block": "1" } }),
      );
      expect(result.headers.get("x-enter")).toBe("");
      expect(result.headers.get("x-context")).toBe("none");
      expect(await new Response(result.html).text()).toContain("/prerender");
      await new Response(result.rsc).text();
    });
  }
});
