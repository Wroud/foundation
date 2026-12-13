<!-- header -->
# Changelog

All notable changes to this project will be documented in this file.

<!-- version:1.0.0 -->
## 1.0.0 (2026-12-13)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.2.0...playground-react-v1.0.0)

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

<!-- version:0.2.0 -->
## 0.2.0 (2026-11-26)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.1.4...playground-react-v0.2.0)

<!-- changelog -->
### ✨ Features

- add story props controls, story panel and story channel ([b12e831](https://github.com/Wroud/foundation/commit/b12e831))

<!-- version:0.1.4 -->
## 0.1.4 (2025-09-22)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.1.3...playground-react-v0.1.4)

<!-- changelog -->
### 🩹 Fixes

- publish sources to npm for source maps ([0631b68](https://github.com/Wroud/foundation/commit/0631b68))

<!-- version:0.1.3 -->
## 0.1.3 (2025-04-24)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.1.2...playground-react-v0.1.3)

<!-- changelog -->
### 🩹 Fixes

- update dependencies ([cde6dc5](https://github.com/Wroud/foundation/commit/cde6dc5))

<!-- version:0.1.2 -->
## 0.1.2 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.1.1...playground-react-v0.1.2)

<!-- changelog -->
### 🩹 Fixes

- dependencies ([4d9200c](https://github.com/Wroud/foundation/commit/4d9200c))

<!-- version:0.1.1 -->
## 0.1.1 (2025-04-22)

[Compare changes](https://github.com/Wroud/foundation/compare/playground-react-v0.1.0...playground-react-v0.1.1)

<!-- changelog -->
### 🩹 Fixes

- include css and md files in package ([8976157](https://github.com/Wroud/foundation/commit/8976157))

<!-- version:0.1.0 -->
## 0.1.0 (2025-04-22)

<!-- changelog -->
### ✨ Features

- extracted from `@wroud/vite-plugin-playground` ([07fd542](https://github.com/Wroud/foundation/commit/07fd542))

