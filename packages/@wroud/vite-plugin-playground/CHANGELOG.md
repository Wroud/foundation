<!-- header -->
# Changelog

All notable changes to this project will be documented in this file.

<!-- version:2.0.0 -->
## 2.0.0 (2026-12-13)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v1.2.0...vite-plugin-playground-v2.0.0)

<!-- changelog -->
### ⚠️  Breaking Changes

- add stories search and fix story loader flash ([403e987](https://github.com/Wroud/foundation/commit/403e987))
  - - Add a fuse.js search field above the stories tree in the sidebar and
    <br>  drawer; the tree gets its own scroll container, active row highlight
    <br>  and truncated names.
    <br>- Show the story loader only after 300ms and fade it out on load, so
    <br>  fast loads no longer flash a spinner; detect iframes that finished
    <br>  loading before hydration.
    <br>- Move IframeView, MarkdownView and Loader into the playground app so
    <br>  their Tailwind classes are scanned by the stylesheet that owns them.
  - @wroud/playground-react/views no longer exports

<!-- version:1.2.0 -->
## 1.2.0 (2026-12-01)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v1.1.1...vite-plugin-playground-v1.2.0)

<!-- changelog -->
### ✨ Features

- persist the selected theme across reloads ([07c769e](https://github.com/Wroud/foundation/commit/07c769e))

<!-- version:1.1.1 -->
## 1.1.1 (2026-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v1.1.0...vite-plugin-playground-v1.1.1)

<!-- changelog -->
### 🩹 Fixes

- pick up story files added while the dev server runs ([5678d5c](https://github.com/Wroud/foundation/commit/5678d5c))

<!-- version:1.1.0 -->
## 1.1.0 (2026-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v1.0.1...vite-plugin-playground-v1.1.0)

<!-- changelog -->
### ✨ Features

- render a controls panel next to stories ([f2512d4](https://github.com/Wroud/foundation/commit/f2512d4))

<!-- version:1.0.1 -->
## 1.0.1 (2026-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v1.0.0...vite-plugin-playground-v1.0.1)

<!-- changelog -->
### 🩹 Fixes

- scan playground sources for tailwind classes when installed from node_modules ([325be6b](https://github.com/Wroud/foundation/commit/325be6b))

<!-- version:1.0.0 -->
## 1.0.0 (2026-10-14)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.15...vite-plugin-playground-v1.0.0)

<!-- changelog -->
### ✨ Features

- add plugin-contributed mounts ([bf779ce](https://github.com/Wroud/foundation/commit/bf779ce))

### 🩹 Fixes

- bundle react-dependent dependencies on the server ([f539c8b](https://github.com/Wroud/foundation/commit/f539c8b))

### ⚠️  Breaking Changes

- mount the playground into the host app ([d976824](https://github.com/Wroud/foundation/commit/d976824))
  - The plugin now contributes a mount to `@wroud/vite-plugin-ssg` instead of
    <br>emitting its own ssg entry, so the playground is served at
    <br>`<base>/playground/` next to the user's app. `ssgPlugin()` and
    <br>`@tailwindcss/vite` are registered by the user; the `bundle` option is
    <br>gone and Vite 8 is required. Stories are collected through an internal
    <br>virtual entry, assets ship through the `./assets/*` export, and the
    <br>package tests run through the shared tests-runner.
  - `playground()` requires `ssgPlugin()` and

<!-- version:0.1.15 -->
## 0.1.15 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.14...vite-plugin-playground-v0.1.15)

<!-- changelog -->
### 🩹 Fixes

- try commit manual deps optimization ([c08b1a7](https://github.com/Wroud/foundation/commit/c08b1a7))

<!-- version:0.1.14 -->
## 0.1.14 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.13...vite-plugin-playground-v0.1.14)

<!-- changelog -->
### 🩹 Fixes

- try commit manual deps optimization ([32b5378](https://github.com/Wroud/foundation/commit/32b5378))

<!-- version:0.1.13 -->
## 0.1.13 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.12...vite-plugin-playground-v0.1.13)

<!-- changelog -->
### 🩹 Fixes

- try commit manual deps optimization ([b0e7b08](https://github.com/Wroud/foundation/commit/b0e7b08))

<!-- version:0.1.12 -->
## 0.1.12 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.11...vite-plugin-playground-v0.1.12)

<!-- changelog -->
### 🩹 Fixes

- publish sources to npm for source maps ([0631b68](https://github.com/Wroud/foundation/commit/0631b68))

<!-- version:0.1.11 -->
## 0.1.11 (2025-05-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.10...vite-plugin-playground-v0.1.11)

<!-- changelog -->
### 🩹 Fixes

- optimize deps exclusions ([33897fb](https://github.com/Wroud/foundation/commit/33897fb))

<!-- version:0.1.10 -->
## 0.1.10 (2025-05-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.9...vite-plugin-playground-v0.1.10)

<!-- changelog -->
### 🩹 Fixes

- optimize deps in vite dev mode ([105042d](https://github.com/Wroud/foundation/commit/105042d))

<!-- version:0.1.9 -->
## 0.1.9 (2025-05-28)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.8...vite-plugin-playground-v0.1.9)

<!-- changelog -->
### 🩹 Fixes

- support for external workspaces ([7f04186](https://github.com/Wroud/foundation/commit/7f04186))

### ⚙️  Refactor

- remove assets handling ([9cdf61d](https://github.com/Wroud/foundation/commit/9cdf61d))

<!-- version:0.1.8 -->
## 0.1.8 (2025-04-26)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.7...vite-plugin-playground-v0.1.8)

<!-- changelog -->
### 🩹 Fixes

- enable proper deps optimization + serve assets statically ([e88282d](https://github.com/Wroud/foundation/commit/e88282d))

<!-- version:0.1.7 -->
## 0.1.7 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.6...vite-plugin-playground-v0.1.7)

<!-- changelog -->
### 🩹 Fixes

- copy css files to the lib folder on publish ([2479b33](https://github.com/Wroud/foundation/commit/2479b33))

<!-- version:0.1.6 -->
## 0.1.6 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.5...vite-plugin-playground-v0.1.6)

<!-- changelog -->
### 🩹 Fixes

- improve the way css loaded ([c9736af](https://github.com/Wroud/foundation/commit/c9736af))

<!-- version:0.1.5 -->
## 0.1.5 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.4...vite-plugin-playground-v0.1.5)

<!-- changelog -->
### 🩹 Fixes

- improve module resolution logic ([ae24fa8](https://github.com/Wroud/foundation/commit/ae24fa8))

<!-- version:0.1.4 -->
## 0.1.4 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.3...vite-plugin-playground-v0.1.4)

<!-- changelog -->
### 🩹 Fixes

- update dependencies ([cde6dc5](https://github.com/Wroud/foundation/commit/cde6dc5))

<!-- version:0.1.3 -->
## 0.1.3 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.2...vite-plugin-playground-v0.1.3)

<!-- changelog -->
### 🩹 Fixes

- dependencies ([4d9200c](https://github.com/Wroud/foundation/commit/4d9200c))

<!-- version:0.1.2 -->
## 0.1.2 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.1...vite-plugin-playground-v0.1.2)

<!-- changelog -->
### 🩹 Fixes

- include css and svg in package ([dcaa600](https://github.com/Wroud/foundation/commit/dcaa600))

<!-- version:0.1.1 -->
## 0.1.1 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/vite-plugin-playground-v0.1.0...vite-plugin-playground-v0.1.1)

<!-- changelog -->
### 🩹 Fixes

- update deps ([19d73a2](https://github.com/Wroud/foundation/commit/19d73a2))

<!-- version:0.1.0 -->
## 0.1.0 (2025-04-22)

<!-- changelog -->
### ✨ Features

- logic extraction to separate packages ([f251a5c](https://github.com/Wroud/foundation/commit/f251a5c))
- initial commit, base implementation ([b5d4ca4](https://github.com/Wroud/foundation/commit/b5d4ca4))

### 🩹 Fixes

- links ([282f6c5](https://github.com/Wroud/foundation/commit/282f6c5))

