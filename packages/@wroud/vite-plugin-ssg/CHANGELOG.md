<!-- header -->
# Changelog

All notable changes to this project will be documented in this file.

<!-- version:7.15.0 -->
## 7.15.0 (2026-12-14)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.14.0...vite-plugin-ssg-v7.15.0)

<!-- changelog -->
### ✨ Features

- pass rsc clientChunks option to plugin-rsc ([b10c327](https://github.com/Wroud/foundation/commit/b10c327))

<!-- version:7.14.0 -->
## 7.14.0 (2026-12-08)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.13.0...vite-plugin-ssg-v7.14.0)

<!-- changelog -->
### ✨ Features

- pass host locals to the rsc onAppStart ([7e887d5](https://github.com/Wroud/foundation/commit/7e887d5))

<!-- version:7.13.0 -->
## 7.13.0 (2026-12-02)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.12.0...vite-plugin-ssg-v7.13.0)

<!-- changelog -->
### ✨ Features

- add invalidate() and abort flights that are no longer needed ([201cb39](https://github.com/Wroud/foundation/commit/201cb39))

<!-- version:7.12.0 -->
## 7.12.0 (2026-12-01)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.11.2...vite-plugin-ssg-v7.12.0)

<!-- changelog -->
### ✨ Features

- hand server state to the client app with onClientState ([4a8f0b2](https://github.com/Wroud/foundation/commit/4a8f0b2))

<!-- version:7.11.2 -->
## 7.11.2 (2026-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.11.1...vite-plugin-ssg-v7.11.2)

<!-- changelog -->
### 🩹 Fixes

- write prerendered pages to decoded route paths ([74436b7](https://github.com/Wroud/foundation/commit/74436b7))

<!-- version:7.11.1 -->
## 7.11.1 (2026-11-23)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.11.0...vite-plugin-ssg-v7.11.1)

<!-- changelog -->
### 🩹 Fixes

- drop the navigate fresh option in favor of refresh() ([1db351b](https://github.com/Wroud/foundation/commit/1db351b))

<!-- version:7.11.0 -->
## 7.11.0 (2026-11-23)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.10.0...vite-plugin-ssg-v7.11.0)

<!-- changelog -->
### ✨ Features

- add refresh() to re-render the current page from a fresh flight ([a2ab884](https://github.com/Wroud/foundation/commit/a2ab884))

<!-- version:7.10.0 -->
## 7.10.0 (2026-11-23)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.9.0...vite-plugin-ssg-v7.10.0)

<!-- changelog -->
### ✨ Features

- add a fresh navigate option that bypasses the prefetch cache ([4c7f4e8](https://github.com/Wroud/foundation/commit/4c7f4e8))

<!-- version:7.9.0 -->
## 7.9.0 (2026-11-18)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.8.1...vite-plugin-ssg-v7.9.0)

<!-- changelog -->
### ✨ Features

- let the rsc onResponse declare the rendered href ([9b80c12](https://github.com/Wroud/foundation/commit/9b80c12))

<!-- version:7.8.1 -->
## 7.8.1 (2026-11-04)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.8.0...vite-plugin-ssg-v7.8.1)

<!-- changelog -->
### 🩹 Fixes

- keep the server document when a client module fails to load ([55d7ee3](https://github.com/Wroud/foundation/commit/55d7ee3))

<!-- version:7.8.0 -->
## 7.8.0 (2026-10-14)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.7.0...vite-plugin-ssg-v7.8.0)

<!-- changelog -->
### ✨ Features

- add plugin-contributed mounts ([bf779ce](https://github.com/Wroud/foundation/commit/bf779ce))

<!-- version:7.7.0 -->
## 7.7.0 (2026-10-13)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.6.0...vite-plugin-ssg-v7.7.0)

<!-- changelog -->
### ✨ Features

- commit response status after the render shell ([eb430d4](https://github.com/Wroud/foundation/commit/eb430d4))

<!-- version:7.6.0 -->
## 7.6.0 (2026-10-09)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.5.2...vite-plugin-ssg-v7.6.0)

<!-- changelog -->
### ✨ Features

- add application HTTP middleware ([148df55](https://github.com/Wroud/foundation/commit/148df55))

<!-- version:7.5.2 -->
## 7.5.2 (2026-09-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.5.1...vite-plugin-ssg-v7.5.2)

<!-- changelog -->
### 🩹 Fixes

- replace deprecated loadBootstrapScriptContent with getClientEntryUrl ([d9395b3](https://github.com/Wroud/foundation/commit/d9395b3))

<!-- version:7.5.1 -->
## 7.5.1 (2026-09-06)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.5.0...vite-plugin-ssg-v7.5.1)

<!-- changelog -->
### 🩹 Fixes

- use transition for hydration ([c4c8d72](https://github.com/Wroud/foundation/commit/c4c8d72))

<!-- version:7.5.0 -->
## 7.5.0 (2026-08-01)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.4.1...vite-plugin-ssg-v7.5.0)

<!-- changelog -->
### ✨ Features

- declare response status and headers from app init ([b4522ef](https://github.com/Wroud/foundation/commit/b4522ef))

<!-- version:7.4.1 -->
## 7.4.1 (2026-07-04)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.4.0...vite-plugin-ssg-v7.4.1)

<!-- changelog -->
### 🩹 Fixes

- render Script and Link as universal components to stop RSC double-emission ([135b910](https://github.com/Wroud/foundation/commit/135b910))

<!-- version:7.4.0 -->
## 7.4.0 (2026-06-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.3.0...vite-plugin-ssg-v7.4.0)

<!-- changelog -->
### ✨ Features

- implement flight navigation with prefetching capabilities and associated tests ([01ede41](https://github.com/Wroud/foundation/commit/01ede41))

<!-- version:7.3.0 -->
## 7.3.0 (2026-06-15)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.2.0...vite-plugin-ssg-v7.3.0)

<!-- changelog -->
### ✨ Features

- add support for resolving entry from node_modules and update related tests ([9caf11b](https://github.com/Wroud/foundation/commit/9caf11b))

<!-- version:7.2.0 -->
## 7.2.0 (2026-06-15)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.1.0...vite-plugin-ssg-v7.2.0)

<!-- changelog -->
### ✨ Features

- add hot module replacement (HMR) support for server components ([446a2b4](https://github.com/Wroud/foundation/commit/446a2b4))

<!-- version:7.1.0 -->
## 7.1.0 (2026-06-15)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v7.0.0...vite-plugin-ssg-v7.1.0)

<!-- changelog -->
### ✨ Features

- add hash-based Content Security Policy (CSP) support ([aa22d47](https://github.com/Wroud/foundation/commit/aa22d47))

<!-- version:7.0.0 -->
## 7.0.0 (2026-06-14)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.5.0...vite-plugin-ssg-v7.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- rebuild SSG on @vitejs/plugin-rsc ([a2a6857](https://github.com/Wroud/foundation/commit/a2a6857))
  - Replace the bespoke SSG pipeline (virtual HTML entries, query-based
    <br>module resolution, manual tag injection) with a renderer built on
    <br>@vitejs/plugin-rsc. The app entry is now plain client React, SSR'd and
    <br>hydrated, with React Server Components as an opt-in second entry.
    <br>
    <br>- Entry discovery is convention-based: `*.entry.tsx` (client) and
    <br>  optional `*.entry.rsc.tsx` (react-server), auto-discovered under `root`
    <br>  or set via the new `entry` / `rscEntry` options. No `rollupOptions.input`.
    <br>- Add `createRscConfig` / `RscInstance` / `toRscInstance`, `toAppInstance`,
    <br>  and the `onAppStart` / `onRoutesPrerender` / `onAppStop` lifecycle for
    <br>  both app and rsc entries; routes drive prerender output.
    <br>- New options: `entry`, `rscEntry`, `react` (inject @vitejs/plugin-react),
    <br>  `prerender` (false for pure-SSR runtime); `renderTimeout` now bounds only
    <br>  the build render.
    <br>- Opt-in streaming client navigation via `navigate()` and per-route `.rsc`
    <br>  flight payloads; `"use server"` actions dispatched at request time.
    <br>- CSP nonce propagation across bootstrap/flight scripts, meta, and
    <br>  `Link` / `Script` components.
    <br>- Swap deps: drop @wroud/vite-plugin-asset-resolver, change-case,
    <br>  magic-string, style-to-object; add @vitejs/plugin-rsc,
    <br>  @vitejs/plugin-react, rsc-html-stream.
  - The entry contract and module API are replaced.

<!-- version:6.5.0 -->
## 6.5.0 (2026-06-03)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.4.0...vite-plugin-ssg-v6.5.0)

<!-- changelog -->
### ✨ Features

- add hotUpdate handler for client environment in ssgPlugin ([7daf3ab](https://github.com/Wroud/foundation/commit/7daf3ab))

<!-- version:6.4.0 -->
## 6.4.0 (2026-05-19)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.3.2...vite-plugin-ssg-v6.4.0)

<!-- changelog -->
### ✨ Features

- enhance client environment configuration with additional dependencies for optimization ([3473ad7](https://github.com/Wroud/foundation/commit/3473ad7))

<!-- version:6.3.2 -->
## 6.3.2 (2026-04-29)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.3.1...vite-plugin-ssg-v6.3.2)

<!-- changelog -->
### 🩹 Fixes

- add nonce attribute for style and link tags in RenderViteTag ([b66cec2](https://github.com/Wroud/foundation/commit/b66cec2))

<!-- version:6.3.1 -->
## 6.3.1 (2026-04-29)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.3.0...vite-plugin-ssg-v6.3.1)

<!-- changelog -->
### 🩹 Fixes

- add forceNonce prop to Script component in Body ([46cae47](https://github.com/Wroud/foundation/commit/46cae47))

<!-- version:6.3.0 -->
## 6.3.0 (2026-04-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.2.0...vite-plugin-ssg-v6.3.0)

<!-- changelog -->
### ✨ Features

- implement streaming support in server API and middleware ([8f9f12b](https://github.com/Wroud/foundation/commit/8f9f12b))

<!-- version:6.2.0 -->
## 6.2.0 (2026-04-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.1.0...vite-plugin-ssg-v6.2.0)

<!-- changelog -->
### ✨ Features

- enhance server API with environment variable support and streaming capabilities ([1f5e0dd](https://github.com/Wroud/foundation/commit/1f5e0dd))

<!-- version:6.1.0 -->
## 6.1.0 (2026-04-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.0.1...vite-plugin-ssg-v6.1.0)

<!-- changelog -->
### ✨ Features

- add support for request headers ([84104bc](https://github.com/Wroud/foundation/commit/84104bc))

<!-- version:6.0.1 -->
## 6.0.1 (2026-04-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v6.0.0...vite-plugin-ssg-v6.0.1)

<!-- changelog -->
### 🩹 Fixes

- href parsing ([d32fd56](https://github.com/Wroud/foundation/commit/d32fd56))

<!-- version:6.0.0 -->
## 6.0.0 (2026-04-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.3.2...vite-plugin-ssg-v6.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- update to Vite 8 ([d9c2e07](https://github.com/Wroud/foundation/commit/d9c2e07))

<!-- version:5.3.2 -->
## 5.3.2 (2026-04-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.3.1...vite-plugin-ssg-v5.3.2)

<!-- changelog -->
### 🩹 Fixes

- update tests ([e1fa61e](https://github.com/Wroud/foundation/commit/e1fa61e))
- parent routes matching ([578fd92](https://github.com/Wroud/foundation/commit/578fd92))

<!-- version:5.3.1 -->
## 5.3.1 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.3.0...vite-plugin-ssg-v5.3.1)

<!-- changelog -->
### 🩹 Fixes

- publish sources to npm for source maps ([0631b68](https://github.com/Wroud/foundation/commit/0631b68))

<!-- version:5.3.0 -->
## 5.3.0 (2025-05-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.2.0...vite-plugin-ssg-v5.3.0)

<!-- changelog -->
### ✨ Features

- better logging and builtin assets resolver for server API ([d46d1bf](https://github.com/Wroud/foundation/commit/d46d1bf))

<!-- version:5.2.0 -->
## 5.2.0 (2025-05-23)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.1.4...vite-plugin-ssg-v5.2.0)

<!-- changelog -->
### ✨ Features

- support assets inlining ([1d5208f](https://github.com/Wroud/foundation/commit/1d5208f))

### ⚙️  Refactor

- rename html tag utilities ([#25](https://github.com/Wroud/foundation/issues/25)) ([4bab8f2](https://github.com/Wroud/foundation/commit/4bab8f2))

<!-- version:5.1.4 -->
## 5.1.4 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.1.3...vite-plugin-ssg-v5.1.4)

<!-- changelog -->
### 🩹 Fixes

- improve module resolution logic ([ae24fa8](https://github.com/Wroud/foundation/commit/ae24fa8))

<!-- version:5.1.3 -->
## 5.1.3 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.1.2...vite-plugin-ssg-v5.1.3)

<!-- changelog -->
### 🩹 Fixes

- update dependencies ([cde6dc5](https://github.com/Wroud/foundation/commit/cde6dc5))

<!-- version:5.1.2 -->
## 5.1.2 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.1.1...vite-plugin-ssg-v5.1.2)

<!-- changelog -->
### 🩹 Fixes

- dependencies ([4d9200c](https://github.com/Wroud/foundation/commit/4d9200c))

<!-- version:5.1.1 -->
## 5.1.1 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.1.0...vite-plugin-ssg-v5.1.1)

<!-- changelog -->
### 🩹 Fixes

- optional dependencies ([c1f3c5f](https://github.com/Wroud/foundation/commit/c1f3c5f))
- optional nonce for script tags, add license ([934fe42](https://github.com/Wroud/foundation/commit/934fe42))

<!-- version:5.1.0 -->
## 5.1.0 (2025-04-19)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.0.1...vite-plugin-ssg-v5.1.0)

<!-- changelog -->
### ✨ Features

- better memory usage and resources disposing, better error logging ([4cdfa3c](https://github.com/Wroud/foundation/commit/4cdfa3c))

### 🩹 Fixes

- error when using multiple packages ([7560925](https://github.com/Wroud/foundation/commit/7560925))
- assets resolving (when asset resolved by another plugin) ([f8b44e9](https://github.com/Wroud/foundation/commit/f8b44e9))

<!-- version:5.0.1 -->
## 5.0.1 (2025-04-15)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v5.0.0...vite-plugin-ssg-v5.0.1)

<!-- changelog -->
### 🩹 Fixes

- revert pages middleware registration ([4e1f86d](https://github.com/Wroud/foundation/commit/4e1f86d))

<!-- version:5.0.0 -->
## 5.0.0 (2025-04-05)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v4.0.0...vite-plugin-ssg-v5.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- correcting pages generation; `?ssg` renamed to `?ssg-entry` ([34bab12](https://github.com/Wroud/foundation/commit/34bab12))
  - correcting pages generation; `?ssg` renamed to `?ssg-entry`

<!-- version:4.0.0 -->
## 4.0.0 (2025-03-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v3.0.0...vite-plugin-ssg-v4.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- better support for `base`; built-in navigation; dynamic routes pre-render ([0dfa60c](https://github.com/Wroud/foundation/commit/0dfa60c))
  - better support for `base`; built-in navigation; dynamic routes pre-render

<!-- version:3.0.0 -->
## 3.0.0 (2025-02-17)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v2.0.1...vite-plugin-ssg-v3.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- support linking multiple pages; split server and client artifacts; better dev experience ([20a1a4f](https://github.com/Wroud/foundation/commit/20a1a4f))
  - support linking multiple pages; split server and client artifacts; better dev experience

<!-- version:2.0.1 -->
## 2.0.1 (2025-02-07)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v2.0.0...vite-plugin-ssg-v2.0.1)

<!-- changelog -->
### 🩹 Fixes

- bump dependencies version ([91a7990](https://github.com/Wroud/foundation/commit/91a7990))

<!-- version:2.0.0 -->
## 2.0.0 (2025-01-27)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v1.0.0...vite-plugin-ssg-v2.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- support SSR manual generation, better support for CSP, support latest Vite, simple API ([0039c0b](https://github.com/Wroud/foundation/commit/0039c0b))
  - support SSR manual generation, better support for CSP, support latest Vite, simple API

<!-- version:1.0.0 -->
## 1.0.0 (2025-01-16)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.2.4...vite-plugin-ssg-v1.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- use release version of react 19 ([12c94db](https://github.com/Wroud/foundation/commit/12c94db))
  - use release version of react 19

<!-- version:0.2.4 -->
## 0.2.4 (2024-11-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.2.3...vite-plugin-ssg-v0.2.4)

<!-- changelog -->
### 🩹 Fixes

- update dependencies ([d1d071a](https://github.com/Wroud/foundation/commit/d1d071a))

<!-- version:0.2.3 -->
## 0.2.3 (2024-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.2.2...vite-plugin-ssg-v0.2.3)

<!-- changelog -->
### 🩹 Fixes

- update dependencies ([25cddb7](https://github.com/Wroud/foundation/commit/25cddb7))

<!-- version:0.2.2 -->
## 0.2.2 (2024-11-19)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.2.1...vite-plugin-ssg-v0.2.2)

<!-- changelog -->
### 🩹 Fixes

- support external modules ([9176ad8](https://github.com/Wroud/foundation/commit/9176ad8))

<!-- version:0.2.1 -->
## 0.2.1 (2024-11-15)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.2.0...vite-plugin-ssg-v0.2.1)

<!-- changelog -->
### 🩹 Fixes

- publish resolvers js file ([1d2a306](https://github.com/Wroud/foundation/commit/1d2a306))

<!-- version:0.2.0 -->
## 0.2.0 (2024-11-13)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.1.2...vite-plugin-ssg-v0.2.0)

<!-- changelog -->
### ✨ Features

- expose resolvers module to allow imports ([c4fde87](https://github.com/Wroud/foundation/commit/c4fde87))

<!-- version:0.1.2 -->
## 0.1.2 (2024-11-13)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.1.1...vite-plugin-ssg-v0.1.2)

<!-- changelog -->
### 🩹 Fixes

- include resolvers type in npm package ([c215627](https://github.com/Wroud/foundation/commit/c215627))

<!-- version:0.1.1 -->
## 0.1.1 (2024-11-13)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-ssg-v0.1.0...vite-plugin-ssg-v0.1.1)

<!-- changelog -->
### 🩹 Fixes

- include in ci build pipeline ([6c09118](https://github.com/Wroud/foundation/commit/6c09118))

<!-- version:0.1.0 -->
## 0.1.0 (2024-11-13)

<!-- changelog -->
### ✨ Features

- ssg for react ([7413d99](https://github.com/Wroud/foundation/commit/7413d99))

