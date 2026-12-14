# @wroud/vite-plugin-ssg

[![ESM-only package][package]][package-url]
[![NPM version][npm]][npm-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c
[npm]: https://img.shields.io/npm/v/@wroud/vite-plugin-ssg.svg
[npm-url]: https://npmjs.com/package/@wroud/vite-plugin-ssg

`@wroud/vite-plugin-ssg` is a Vite plugin that renders React applications to static HTML at build time. It is built on top of [`@vitejs/plugin-rsc`](https://www.npmjs.com/package/@vitejs/plugin-rsc). Your app entry is ordinary client-flavored React — hooks, contexts, DI containers and routers work directly — rendered to HTML during the build and hydrated in the browser. React Server Components are an opt-in extension via a separate rsc entry.

## Features

- **Static Site Generation (SSG)**: Renders each route to a static `.html` file at build time.
- **Client-first entry**: Your entry is plain React client code; no `"use client"` ceremony required for the app itself.
- **Opt-in React Server Components**: Add an `*.entry.rsc.tsx` to fetch data and render server components around your app, powered by `@vitejs/plugin-rsc`.
- **You own routing**: A single root component decides what to render per URL; `onRoutesPrerender` lists the routes to emit. The plugin does no routing.
- **Opt-in client navigation**: Each route also emits an RSC flight payload (`*.rsc`). Links do full-page loads by default (no global click/history hijacking — safe alongside any router); call `navigate()` for streaming client-side transitions when you want them.
- **Server actions at request time**: `"use server"` functions run through the rsc handler in dev and in a `prerender: false` runtime — both post-hydration calls and no-JS `<form action>` progressive enhancement, with no app wiring.
- **HMR / React Refresh**: Fast development through Vite + `@vitejs/plugin-react`.

## Requirements

- **React** 19 or higher
- **Vite** 8 or higher

`ssgPlugin()` injects `@vitejs/plugin-rsc` and `@vitejs/plugin-react` for you — you only add `ssgPlugin()` to your `plugins`. If you already use a React plugin (for example `@vitejs/plugin-react-swc`), pass `ssgPlugin({ react: false })`.

## Installation

```sh
npm install @wroud/vite-plugin-ssg
```

## Usage

### Options

```ts
interface SsgPluginOptions {
  /**
   * Milliseconds before a page render is aborted during the SSG build, so a
   * suspended-forever component cannot hang it. Dev renders follow the
   * request's abort signal instead. @default 10000
   */
  renderTimeout?: number;
  /**
   * Path to the app entry file (client code), relative to Vite `root`.
   * When omitted, a single `*.entry.{tsx,ts,jsx,js}` file is auto-discovered.
   */
  entry?: string;
  /**
   * Path to the optional react-server entry. When omitted, a single
   * `*.entry.rsc.{tsx,ts,jsx,js}` file is auto-discovered.
   */
  rscEntry?: string;
  /** Inject `@vitejs/plugin-react` automatically. @default true */
  react?: boolean;
  /**
   * Options passed to `@vitejs/plugin-rsc`. `clientChunks(meta)` returns the
   * client chunk group of a client reference; plugin-rsc groups by
   * `meta.serverChunk` (the rsc chunk holding its proxy) when omitted.
   */
  rsc?: { clientChunks?: (meta: { id: string; normalizedId: string; serverChunk: string }) => string | undefined };
}
```

### Example configuration

The root component is discovered by convention: name it `*.entry.{tsx,ts,jsx,js}` (for example `index.entry.tsx`) anywhere under your Vite `root`. No `rollupOptions.input` is needed.

```ts
import { defineConfig } from "vite";
import { ssgPlugin } from "@wroud/vite-plugin-ssg";

export default defineConfig({
  root: "src",
  build: { outDir: "../dist" },
  plugins: [ssgPlugin()],
});
```

If you have a non-standard layout or want to be explicit, pass `ssgPlugin({ entry: "index.entry.tsx" })`.

### App entry

Create `src/index.entry.tsx`. Its default export is a full-document component that renders based on the URL. The entry is **client code**: it runs during SSR and in the browser (never in the react-server environment), so hooks, React context, DI containers and routers work exactly as in a plain React app — no `"use client"` directives needed.

```tsx
import type { IndexComponentProps } from "@wroud/vite-plugin-ssg";
import { Html, Head, Body } from "@wroud/vite-plugin-ssg/react/components";
import { Counter } from "./Counter.js";
import "./index.css";

export default function Index({ context }: IndexComponentProps) {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <title>Home</title>
      </Head>
      <Body>
        <h1>Home</h1>
        <Counter />
      </Body>
    </Html>
  );
}
```

`context` carries `{ href, base, cspNonce }` for the page being rendered; request `headers` are available only to the ssr `onAppStart` context (dev requests) and to the rsc entry's `context`, never to the component. Assets are injected automatically (there is **no** `renderTags`/`mainScriptUrl` — the bootstrap script and CSS are added for you).

### React Server Components (optional)

To run logic in the react-server phase — async data loading at build time, server components — add `src/index.entry.rsc.tsx`. Use `createRscConfig` (the rsc twin of `createAppConfig`): it accepts a server component plus an optional lifecycle. The component receives `children` — the rendered client entry — and wraps, replaces, or surrounds it:

```tsx
import type { RscEntryProps } from "@wroud/vite-plugin-ssg";
import { createRscConfig } from "@wroud/vite-plugin-ssg/app";
import { PostsProvider } from "./posts-provider.js";

async function RscRoot({ context, app, children }: RscEntryProps<MyRscApp>) {
  const posts = await loadPosts(app.db);
  return <PostsProvider posts={posts}>{children}</PostsProvider>;
}

export default createRscConfig(RscRoot, {
  onAppStart: () => ({ base: "/", db: openDb() }),
  onRoutesPrerender: (app) => listPages(app.db),
  onAppStop: (app) => app.db.close(),
});
```

- `children` — the client entry, already rendered with `context`; return it as-is to pass through.
- `app` — the result of the rsc `onAppStart`; it stays on the server and is **never** serialized into production output. (In dev, React's flight debug info echoes server-component props — treat dev payloads as non-confidential, as with any RSC framework.)
- A bare component default export (without `createRscConfig`) works too.

To hand server data to the client app, wrap `children` in your own `"use client"` provider (like `PostsProvider` above): its props are flight-serialized, and your entry reads them via context anywhere in its tree. Providers render no DOM, so wrapping outside `<Html>` is valid.

```tsx
// posts-provider.tsx
"use client";
import { createContext, useContext } from "react";

const PostsContext = createContext<Post[]>([]);
export const usePosts = () => useContext(PostsContext);
export function PostsProvider({ posts, children }) {
  return (
    <PostsContext.Provider value={posts}>{children}</PostsContext.Provider>
  );
}
```

The rsc `onAppStart` runs for each render — every request, every prerendered page, and once to list routes — and `onAppStop` is invoked when that render finishes. When the rsc entry declares `onRoutesPrerender`, it takes precedence over the app entry's.

Three usage modes:

| Mode          | Files             | What runs where                                                                        |
| ------------- | ----------------- | -------------------------------------------------------------------------------------- |
| Client-native | `*.entry.tsx`     | your app is plain client React, SSR'd + hydrated; the plugin supplies the rsc plumbing |
| RSC-native    | `*.entry.rsc.tsx` | pure server components, no client entry needed; routes via the rsc `onRoutesPrerender` |
| Combined      | both              | server components compose around the client app via `children`                         |

Components in the rsc entry's graph are server components (they may be `async`, run only at build time, and cannot use hooks or context); your app entry and everything it imports stay client components.

### Routes and app lifecycle

Use `createAppConfig` to run startup logic and declare which routes to pre-render. Each route in `onRoutesPrerender` becomes one `.html` file, rendered by your root component with `context.href` set to that route — your root decides what to show. URL-encoded route segments are decoded for the file name, so `/docs/%40scope/` is written to `docs/@scope/index.html`. Plain `<a href="/about">` links navigate between them.

```tsx
import { createAppConfig } from "@wroud/vite-plugin-ssg/app";

function Index({ context }: IndexComponentProps) {
  const { pathname } = new URL(context.href ?? "/", "http://localhost/");
  if (pathname === "/about") return <AboutPage />;
  return <HomePage />;
}

export default createAppConfig(Index, {
  onAppStart: async (context) => ({ base: context.base ?? "/" }),
  onRoutesPrerender: () => ["/", "/about"],
});
```

Without `onRoutesPrerender`, only `/` is pre-rendered.

`onAppStart` runs in both client-flavored environments: during SSR of each page, and in the browser once before hydration (awaited before `hydrateRoot`, so async initialization is safe). It can create non-serializable infrastructure — a DI container, a router — and its returned data is provided to the whole tree via `useAppContext()`, surviving `navigate()` transitions:

```ts
export default createAppConfig(Index, {
  onAppStart: async (context) => ({
    base: context.base ?? "/",
    container: buildDiContainer(),
    router: await createRouter(context.base ?? "/"),
  }),
  onRoutesPrerender: (app) => ["/", "/about"],
  onAppStop: (app) => app.container.dispose(),
});
```

`onAppStop` pairs with each `onAppStart`: the build invokes it after a page finishes prerendering and after route discovery, so resources opened per start are released per start.

Lifecycle summary:

| Hook                                    | File              | Runs in                         | Purpose                                        |
| --------------------------------------- | ----------------- | ------------------------------- | ---------------------------------------------- |
| `onAppStart` (`createAppConfig`)        | `*.entry.tsx`     | ssr (per page) + browser (once) | app state, DI, router for `useAppContext()`    |
| `onRoutesPrerender` (`createAppConfig`) | `*.entry.tsx`     | ssr (build)                     | routes to emit                                 |
| `onAppStop` (`createAppConfig`)         | `*.entry.tsx`     | ssr                             | release resources, paired with each start      |
| `onAppStart` (`createRscConfig`)        | `*.entry.rsc.tsx` | rsc (per render)                | server-only data for the rsc root (`app` prop) |
| `onRoutesPrerender` (`createRscConfig`) | `*.entry.rsc.tsx` | rsc (build)                     | routes to emit (takes precedence)              |
| `onAppStop` (`createRscConfig`)         | `*.entry.rsc.tsx` | rsc                             | release resources, paired with each start      |
| `onClientState` (`createRscConfig`)     | `*.entry.rsc.tsx` | rsc (per render)                | state to send to the client entry              |
| `onClientState` (`createAppConfig`)     | `*.entry.tsx`     | ssr + browser (per payload)     | apply the state sent by the rsc entry          |

### Server state for the client app

To give the client app a value the server already resolved — the signed-in user for a route guard, for example — return it from `onClientState` on the rsc entry. The hook takes the value the rsc `onAppStart` returned and may be async:

```tsx
// index.entry.rsc.tsx
export default createRscConfig(RscRoot, {
  onAppStart: async (context) => ({
    base: context.base ?? "/",
    user: await loadUser(context.headers),
  }),
  onClientState: (app): Session => ({ user: app.user }),
});
```

The client entry receives it in its own `onClientState`, together with the value its `onAppStart` returned:

```tsx
// index.entry.tsx
export default createAppConfig(Index, {
  onAppStart: (context) => ({
    base: context.base ?? "/",
    router: createRouter({ navigate: context.navigate }),
  }),
  onClientState: async (app, state: Session | undefined) => {
    await app.router.setUser(state?.user);
  },
});
```

The client hook runs:

- during SSR, after `onAppStart` and before `onResponse`;
- in the browser on first load, after `onAppStart` and before hydration;
- in the browser for every later payload — `navigate()`, `refresh()`, a server action — before that payload renders.

Notes:

- The client hook may be async. If a newer payload arrives while it is still running, the hook is called for the newer payload right away and the older payload is not rendered.
- `state` is typed by the annotation on the hook's parameter; without one it is `unknown`. If you pass the app type explicitly, pass the state type too: `createAppConfig<MyApp, Session>(…)`. The state is `undefined` when the rsc entry declares no `onClientState` or returns `undefined`.
- The hook does not run when the client entry starts only to list routes for `onRoutesPrerender`.
- Keep the state in a store your components subscribe to. The data returned from `onAppStart`, which `useAppContext()` provides, is a place to hold that store.
- The value is data: plain objects, arrays, `Date`, `Map`, `Set`. Class instances, functions and React elements are not supported. Treat it as read-only.

The state is written into the document and its `.rsc` file. A prerendered page, or a response stored in a shared cache, delivers the same state to every visitor, so return per-user state only from responses that are rendered per request and not shared.

### Hydration

The browser entry calls `hydrateRoot` only after the Flight payload, the app entry and every client module whose load the payload has started have finished loading. If one of them fails to load, the server-rendered document is left as it is, and the entry dispatches a cancelable `vite:preloadError` event on `window` with the error as `payload`, the same event Vite dispatches for a failed dynamic import. Without `preventDefault()`, the entry then throws the error. On a page left this way, `navigate()` falls back to a full navigation.

```ts
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  report(event.payload);
});
```

Client modules referenced by later payloads (`navigate()`, server actions) or by payload rows still streaming when hydration starts load during render, so a failure there reaches the nearest error boundary.

### Mounts

A plugin can add its own app to the site under a path. It declares the app in its plugin `api`:

```ts
import type { Plugin } from "vite";

export function adminPlugin(): Plugin {
  return {
    name: "my-admin",
    api: {
      ssg: {
        mounts: [{ path: "admin", entry: "my-admin/app" }],
      },
    },
  };
}
```

With `plugins: [adminPlugin(), ssgPlugin()]` the admin app is served at `<base>/admin/`.

A mount takes:

- `path`: location of the app under Vite `base`. Required; `/` belongs to your own entry.
- `entry`, `rscEntry`: same forms and meaning as the plugin options.

Each mount is a separate app:

- It has its own `onAppStart`, `onAppStop`, `onResponse`, middleware and `useAppContext()` data.
- `context.base` is the mount base, for example `/site/admin/` with `base: "/site/"`. `useBase()`, `<Link>` and `<Script>` use it.
- Routes returned from `onRoutesPrerender` are relative to the mount: `"/users"` is written to `site/admin/users.html`.
- `navigate()`, `prefetch()`, `refresh()` and `invalidate()` work inside the mount. A link into another mount is a full page load.
- Its code is loaded only for requests under its path, on the server and in the browser.

### Client navigation (optional)

By default, links are plain full-page loads — the plugin installs **no** global click or history handlers, so it never conflicts with your own router. To opt into streaming flight transitions, use the `navigate` function the plugin hands your app.

`navigate(href)` only fetches that route's RSC payload and swaps the rendered tree in place — it does **not** touch the URL or history. You (or your router) own history; call `navigate()` to update the content. Its returned promise **rejects** if the flight fetch fails (including when it consumes a prefetch that failed), so catch it and fall back to a full-page load — as the example below does. A later `navigate()` or `refresh()` aborts a call still waiting for its flight; the aborted call resolves without rendering.

`navigate`, `prefetch`, `refresh` and `invalidate` are delivered through `context.navigate` / `context.prefetch` / `context.refresh` / `context.invalidate` — the same `context` your `onAppStart` receives. They exist only in the browser (they are `undefined` during SSR, where there is nothing to navigate), so capture them in your app data and let any component reach them via `useAppContext()`:

```tsx
import { createAppConfig } from "@wroud/vite-plugin-ssg/app";
import { useAppContext } from "@wroud/vite-plugin-ssg/react/components";

export default createAppConfig(Index, {
  onAppStart: (context) => ({
    base: context.base ?? "/",
    navigate: context.navigate,
    prefetch: context.prefetch,
    refresh: context.refresh,
    invalidate: context.invalidate,
  }),
  onRoutesPrerender: () => ["/", "/about"],
});

function Link({ href, children }: { href: string; children: React.ReactNode }) {
  const { navigate, prefetch } = useAppContext<{
    navigate?: (href: string) => Promise<void>;
    prefetch?: (href: string) => Promise<void>;
  }>();
  return (
    <a
      href={href}
      onPointerEnter={() => prefetch?.(href)}
      onFocus={() => prefetch?.(href)}
      onClick={(e) => {
        e.preventDefault();
        history.pushState(null, "", href);
        navigate?.(href)?.catch(() => {
          location.href = href;
        });
      }}
    >
      {children}
    </a>
  );
}
```

For browser back/forward, wire `popstate` yourself with the same `navigate`: `window.addEventListener("popstate", () => navigate(location.href))`.

#### Intent-based prefetch

`prefetch(href)` warms a route's flight **before** the user commits to navigating — call it on link hover, focus, or when a link scrolls into view, then `navigate(href)` on click reuses the warm payload instead of issuing a fresh request, so the transition has nothing to wait for.

It fetches the same flight `navigate` would and stores the **parsed** payload in a small in-memory cache keyed by URL (hash-stripped), so it helps even for private/`no-store` routes that an HTTP cache can't reuse. It never swaps the rendered tree — only `navigate` does that. Concurrent `prefetch` calls for the same href (and a `navigate` that lands while a prefetch is still in flight) share a single request; a `navigate` that consumes a cached payload evicts it. The cache is bounded and entries expire after a short TTL. Prefetch is best-effort: a failed prefetch is swallowed and evicts its entry, so the next `navigate` or `prefetch` retries cleanly. Server actions are never served from or written to this cache, and a server action's response calls `invalidate()`.

#### Refresh and invalidate

`refresh()` re-renders the current page from the server after its data changed: it calls `invalidate()`, then fetches a new flight for `location.href` and renders it in a transition. It does not touch the URL or history. Like `navigate`, its promise rejects if the fetch fails.

```ts
const { refresh } = useAppContext<{ refresh?: () => Promise<void> }>();

await saveSettings(values);
await refresh?.();
```

`invalidate()` drops every cached flight, including prefetches still in flight, without fetching anything. The next `navigate()` or `prefetch()` fetches a new flight. A `navigate()` still waiting for its flight aborts that request and fetches again. Use it instead of `refresh()` when the change that made cached flights stale also sends the app to another URL, such as a sign-in that redirects. Call `invalidate()` before `navigate()`; in the other order the new page is requested twice:

```ts
applySession(state);
invalidate?.();
await navigate?.("/account");
```

### Server actions (optional)

`"use server"` functions are dispatched by the rsc entry's default-export handler **at request time** — in dev and in a `prerender: false` runtime (your own server, edge, or lambda). No app wiring is needed; the browser entry registers the server-action callback and the handler routes both paths:

- **Post-hydration calls** — calling a server function from a client component (a click handler, `useActionState`, …) POSTs the encoded arguments to the route's flight endpoint. The handler runs the function and streams a fresh RSC payload back, so the return value and any re-render arrive in a single round trip.
- **Progressive enhancement** — `<form action={fn}>` works without JavaScript: the no-JS POST is decoded, the action runs, and the handler responds with freshly rendered HTML (`useActionState` form state is hydrated on the client).

The static SSG build has no server, so actions cannot run during prerender. Render any route that depends on them through the runtime handler (`prerender: false`).

### Generated output

For `outDir: "dist"` and routes `/`, `/about`:

- `dist/index.html`, `dist/about.html` — the static HTML pages (served site).
- `dist/index.rsc`, `dist/about.rsc` — the RSC flight payload for each route (client navigation).
- `dist/assets/*` — client JS/CSS bundles.
- `dist-rsc/`, `dist-ssr/` — intermediate RSC and SSR builds (not served).

## Response status and headers

Application code decides things the HTTP host must commit to the wire before the body streams: the status of a not-found route, `Cache-Control` for the CDN in front of you, `X-Robots-Tag`. Declare them with `onResponse`, a hook that maps your started app state to response metadata:

```tsx
export default createAppConfig(App, {
  async onAppStart({ href, base }) {
    const router = await routerService.setup(base ?? "/", href);
    return { base: base ?? "/", router };
  },
  onResponse: ({ router }) => ({
    status: router.matched ? 200 : 404,
    headers: {
      "cache-control": router.matched?.public
        ? "public, max-age=300"
        : "no-store",
    },
  }),
});
```

`onResponse` is available on both `createAppConfig` and `createRscConfig`, takes the value your `onAppStart` returned, and may be async. It runs after initialization and before any rendering begins, so the runtime always has your metadata in hand. Return `undefined` for routes with nothing to declare.

This is deliberately not an in-render API. Your app resolves its route during `onAppStart` — a phase that can `await` anything it needs — and React then renders that decision. Letting a component set a status mid-render would mean racing the point at which the status line is already committed to the wire.

### When the status is committed

Your metadata describes the page you intended to render. Whether that render actually happened is only known once React has done its work, so the runtime defers the final decision to the last moment at which a status can still change — the shell — and overrides your metadata when the render it described did not happen:

- A render error reported by React before the commit point (a thrown component, a failed data fetch, a flight error from the rsc entry) turns the response into **500**.
- A render aborted through the request's `AbortSignal` (a deadline such as `AbortSignal.timeout`, or a client that went away) turns it into **503**.
- In both cases the response carries `Cache-Control: no-store` and none of your `onResponse` headers, so a CDN never stores a broken page and a crawler never indexes it. The runtime keeps ownership of `content-type` and `vary`.

The body still streams. If the shell itself failed, the runtime sends its fallback page and the browser renders the app client-side. If the error sat inside a Suspense boundary, the real document goes out with React's fallback and client-retry markers in place, exactly as React would stream it, only under a status that tells caches and crawlers not to keep it.

For a progressive document the commit point is the moment the shell is ready. Errors in boundaries that resolve later cannot change a status line that has already been sent — that is React's own rule, and the reason the fallback plus client retry exists. A flight (`.rsc`) response commits at its first flush.

For crawlers and other clients that must not see Suspense fallbacks, pass `settled: true` and the handler waits for the whole tree before committing. Every error reported during the render then counts, flight responses are buffered to completion, and a render that never settles before its signal aborts answers `503` instead of hanging:

```ts
const response = await runtime.handler(
  new Request(url, { headers, signal: AbortSignal.timeout(10_000) }),
  { settled: true },
);
```

`runtime.handler` returns a `Response` whose `status` and `headers` are final before the body is consumed — the order a serverless host needs, with no buffering of the body and no inspection of React's error markers. Middleware sees that same resolved response and may still rewrite it. A failed server action keeps its `500` on the flight result regardless of the app's declared status.

If an app declares `onResponse` on both entries, the client entry's result wins per key, since it runs later. A flight request has no SSR pass, so the client entry's `onResponse` never runs for it — flight responses carry only the **rsc** entry's metadata.

That asymmetry is yours to handle, because the runtime never invents a cache policy for a successful render: it sets no `Cache-Control` of its own on any response that rendered as intended. A document and its `.rsc` counterpart are two encodings of the same render, so if your `onResponse` lives on the client entry, do not let a cache treat `.rsc` more permissively than the document for the same route. A `.rsc` cached as `200` against a `404` document lets a client-side navigation render a page the server no longer serves, and a shared-cached `.rsc` also reuses whichever `cspNonce` was minted for the request that filled the cache.

Putting `onResponse` on the **rsc** entry removes the asymmetry entirely: it runs during the flight render, so both paths derive identical metadata from one place at no extra cost.

`handleSsg` (the static build path) always renders settled and returns `{ status, headers }` alongside its streams, so a prerendered route whose data fetch failed reports `500` and one that hit `renderTimeout` reports `503`. The build fails on any route that reports a 5xx status, since a broken page must never reach the CDN as a static file. A 4xx status declared by your app is a legitimate page: the build logs a warning and still writes its HTML.

### Shared caches and the request URL

The runtime writes the request URL into each response. When a shared cache serves one stored response for several URLs — a CDN cache key that ignores the query string, for example — return `href` from the rsc entry's `onResponse` to name the URL the response was rendered for:

```tsx
export default createRscConfig(RscRoot, {
  async onAppStart({ href, base }) {
    const router = await routerService.setup(base ?? "/", href);
    return { base: base ?? "/", router };
  },
  onResponse: ({ router }) =>
    router.matched?.public
      ? {
          href: router.href,
          headers: { "cache-control": "public, s-maxage=300" },
        }
      : { headers: { "cache-control": "no-store" } },
});
```

- `href` is an absolute URL or one relative to the request URL, such as `/review?src=a`. Here `router.href` is the URL your router built from the params the matched route declares.
- It replaces the request URL in the `context` of the rsc root and of the client entry (`onAppStart` during SSR and the component) and in the flight payload, for document, `.rsc`, server-action and `handleSsg` responses.
- The rsc `onAppStart` still receives the request URL. For a `.rsc` request that is the URL of the route, not of the `.rsc` file.
- Without `href` the request URL is used. Only `createRscConfig` reads `href`.
- In the browser `context.href` is `window.location.href`.
- State your own code sends to the client, such as router state passed to a `"use client"` provider, is not rewritten.

### HTTP middleware

Register optional Fetch middleware through `createRscConfig`. It wraps HTML, RSC, and server-action requests in Vite development and production, including Lambda. The first middleware in the array is outermost.

```tsx
import { createRscConfig } from "@wroud/vite-plugin-ssg/app";
import type { RequestMiddleware } from "@wroud/vite-plugin-ssg";
import { withRequestContext } from "./request-context.js";

const contextMiddleware: RequestMiddleware = (next) => (request) =>
  withRequestContext(request, (resolvedRequest) => next(resolvedRequest));

export default createRscConfig(RscRoot, {
  middleware: [contextMiddleware],
  onAppStart: (context) => ({ base: context.base ?? "/" }),
});
```

The adapter delegates to your application's `withRequestContext` helper, which calls `next` with the resolved request.

```ts
type RequestHandler = (request: Request) => Response | Promise<Response>;
type RequestMiddleware = (next: RequestHandler) => RequestHandler;
```

Both types are exported from `@wroud/vite-plugin-ssg` and `@wroud/vite-plugin-ssg/app`. Middleware can replace requests, return responses directly, modify responses, catch downstream errors, and establish asynchronous request context.

### Request locals

A host that calls `runtime.handler` can pass a value it resolved for the request, such as the user it read from a session cookie:

```ts
const response = await runtime.handler(request, {
  locals: { user: await verifySession(request) },
});
```

The rsc entry receives it as the second argument of `onAppStart`:

```tsx
interface Locals {
  user?: User;
}

export default createRscConfig(RscRoot, {
  onAppStart: async (context, locals: Locals | undefined) => ({
    base: context.base ?? "/",
    user: locals?.user ?? (await loadUser(context.headers)),
  }),
});
```

- `locals` is `undefined` when the caller passes none: in Vite development, while prerendering and while listing routes.
- It is typed by the annotation on the parameter; without one it is `unknown`. If you pass the app type explicitly, pass the locals type too: `createRscConfig<MyApp, Locals>(…)`.
- It is not part of `context` and is not sent to the client entry or the browser. To send part of it to the client app, return that part from `onClientState`.
- Middleware and server actions do not receive it, and middleware that replaces the request does not change it. A server action runs before `onAppStart`, so a check that `onAppStart` makes on `locals` does not guard the action.
- On the host, `SsgRuntime<Locals>` and `SsgRequestOptions<Locals>` from `@wroud/vite-plugin-ssg/react/rsc/server-rsc` type the option.

## CSP

Set Vite's [`html.cspNonce`](https://vite.dev/config/shared-options.html#html-cspnonce) and the plugin applies it everywhere a nonce is needed, in dev and in build output:

- the hydration bootstrap `<script>` and the inline RSC flight payload `<script>`s;
- a `<meta property="csp-nonce" nonce="…">` tag in `<head>`, which Vite's preload helper and dev client read at runtime;
- `context.cspNonce` for your components, and the `Link`/`Script` components: `Link` sets `nonce` on every `<link>`; `Script` sets it only when it renders inline content (children or `dangerouslySetInnerHTML`) or when you pass `forceNonce` — an explicitly passed `nonce` prop always wins. The nonce also rides the flight payload, so server, hydration and `navigate()` renders agree on it.

Vite documents `html.cspNonce` as a per-request **placeholder** that your host substitutes into responses — the plugin emits it verbatim.

The policy for nonce mode (dev, or production behind edge compute):

```
script-src 'self' 'nonce-<value>'; style-src 'self'
```

- In dev, add `'unsafe-eval'` to `script-src` (`@vitejs/plugin-rsc`'s `findSourceMapURL` evaluates source maps) and `'unsafe-inline'` to `style-src` (injected dev styles). With a header-delivered CSP, browsers hide the `nonce` content attribute, so React's dev hydration diff logs an attribute-mismatch warning for inline `Script` elements — a known cosmetic warning; hoisted `Link`/meta tags are unaffected.
- `'strict-dynamic'` is optional: it makes browsers ignore `<link rel="modulepreload">` and voids `'self'` — a performance cost, not a security hole.
- The stylesheet and modulepreload `<link>`s injected by `@vitejs/plugin-rsc` cannot carry a nonce (react-dom's `preinit`/`preloadModule` strip it and dedupe by URL — an upstream limitation); they are covered by `'self'`.

Choosing a CSP strategy for the static output:

- **Dynamic SSR server** (`prerender: false`, rendering every request through the rsc entry's default-export handler): generate a fresh nonce per request and pass it as the handler's second argument — `handler(request, { cspNonce })`. It overrides the build-time `html.cspNonce` for that render and flows everywhere the baked value would (bootstrap and flight `<script>`s, the `csp-nonce` meta, and `context.cspNonce` for `Link`/`Script`). Emit the matching `script-src 'self' 'nonce-<value>'` header on the same response and never cache it.
- **Edge compute in front of static files** (Cloudflare Workers, edge middleware, …): set `html.cspNonce` to a placeholder and substitute a fresh value per request in **both** the `.html` file and the matching `*.rsc` file — the nonce is embedded in the flight JSON too. Never cache substituted responses.
- **Static headers or no header control**: a per-request nonce is impossible (it would be identical for every visitor, which defeats it). Use a hash-based CSP instead — set the plugin's `csp` option (see below).

### Hash-based CSP for the static build

For a purely static deployment (GitHub Pages, S3, any host without per-request compute) where a nonce makes no sense, enable hash mode:

```ts
ssgPlugin({ csp: true });
```

For each pre-rendered page the plugin computes a hash of every inline `<script>` it emits — the hydration bootstrap, the RSC flight payload chunks, and your inline `Script` components — and assembles a policy that allows exactly those scripts:

```
script-src 'self' 'sha256-…' 'sha256-…' …
```

The hashes are page-specific (each page lists its own scripts) and deterministic across builds. `csp` and Vite's `html.cspNonce` are mutually exclusive — setting both throws.

Hash mode is a **build-time only** technique, and deliberately so: a hash must be known before the policy is sent, but the inline RSC flight payload is emitted at the _end_ of the document with per-request content, so its hash isn't known until the whole page has rendered. Pre-rendering buffers the full page anyway (it writes a file), so hashing is free there — but a streaming request-time render cannot list a hash for a script it hasn't produced yet. This is the same split every framework makes: hashes for static/prerendered output (Astro's CSP, Next.js SRI), a **nonce** for dynamic streaming SSR (Next.js App Router). So `csp` is inert in dev and for `prerender: false`; for a dynamic SSR server use a per-request nonce instead (next bullet — the nonce already rides the bootstrap and flight `<script>`s).

By default the policy ships inside each page as a `<meta http-equiv="Content-Security-Policy">` injected at the start of `<head>`, so no server header is needed. Options:

```ts
ssgPlugin({
  csp: {
    algorithm: "sha256", // or "sha384" | "sha512"
    meta: true, // inject the <meta> tag (default)
    manifest: true, // also write csp-manifest.json mapping each route → policy + hashes
    directives: {
      // base directives the per-page policy is built from; the computed
      // hashes are appended to script-src (created as 'self' when absent)
      "default-src": ["'self'"],
      "img-src": ["'self'", "data:"],
    },
  },
});
```

- Deliver the policy via a header instead of (or alongside) the meta tag by setting `manifest: true` and reading `csp-manifest.json` (`{ version, algorithm, pages: [{ route, file, policy, hashes }] }`) in your host config; set `meta: false` to drop the in-page tag.
- The injected `<meta>` is enforced **in addition to** any `Content-Security-Policy` response header — a resource must satisfy _every_ active policy. If your host already sends a CSP header that lacks these per-page hashes, it will block the very inline scripts the meta allows. In that case use `meta: false` and fold the manifest's hashes into that header instead of shipping two policies.
- Do **not** add `'strict-dynamic'`: it voids `'self'`, which is what covers `@vitejs/plugin-rsc`'s `modulepreload`/stylesheet `<link>`s — those cannot be hashed (react-dom strips their nonce/hash and dedupes by URL).
- The generated policy only constrains `script-src` unless you add more `directives`, so enabling it will not unexpectedly block images, styles, or fetches.
- A `<meta>`-delivered policy cannot carry `frame-ancestors`, `report-uri`, `report-to`, or `sandbox` — browsers ignore those directives when they arrive via meta. If you add them to `directives` while `meta` is on, the plugin warns at build time; deliver them through a response header instead (`meta: false` + the manifest policy).

## Notes

- **Relative `fetch()` during dev SSR**: in dev, root-relative fetches (`fetch("/api/...")`) made while rendering on the server are resolved against the current request origin, so they reach your Vite middlewares (including `server.proxy`) exactly like browser fetches. In production (SSG build) there is no server — use absolute URLs (e.g. from an environment variable) for any build-time fetching.
- **`.env` files are not loaded into `process.env` during prerender**: the SSG build imports your rsc/ssr bundles in the Vite build process, which never reads `.env` files into `process.env` — only shell-exported variables are visible to `process.env.X` reads in `onAppStart`, `onRoutesPrerender` and server components at build time. `import.meta.env.VITE_*` keys keep working (Vite bakes them at build). If your build-time code needs values from a `.env` file, export them in the shell (e.g. CI secrets) or load them yourself before `vite build` (`node --env-file=.env`, `dotenv -e .env -- vite build`).
- **`"use server"` actions run at request time only**: they are dispatched by the rsc handler in dev and in a `prerender: false` runtime (post-hydration calls and no-JS `<form action>` progressive enhancement — see [Server actions](#server-actions-optional)). The static build output is just HTML + flight payloads with no server, so actions cannot run during prerender.
- **React context across the server/client boundary**: components in the rsc entry's graph are server components and cannot read React context (including `useAppContext`). Pass data to them via props, and bridge data to the client app by wrapping `children` in a `"use client"` provider with serializable props.
- **TypeScript**: add `@vitejs/plugin-rsc/types` to your `tsconfig.json` `types` for `import.meta.viteRsc` typings.

## Documentation

For detailed usage and API reference, visit the [documentation site](https://wroud.dev).

## Changelog

All notable changes to this project will be documented in the [CHANGELOG](./CHANGELOG.md) file.

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
