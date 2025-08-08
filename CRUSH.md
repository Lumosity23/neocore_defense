# CRUSH.md

Project: NEOCORE_DEFENSE (vanilla JS + browser)

Build/run
- Open index.html in a modern browser, or use a static server: npx serve . or python3 -m http.server 8000
- Live dev: npx live-server .

Lint/format
- Linter: none configured. Recommended: npx eslint . (env: browser, es2020)
- Formatter: none configured. Recommended: npx prettier -w "**/*.{js,css,html}"

Tests
- No test framework configured. If adding Vitest/Jest, document here.
- Single test example (Vitest): npx vitest run path/to/file.test.js -t "test name"

Imports/modules
- Current code uses classic scripts (no bundler). Prefer relative paths and keep code ES5/ES2015-compatible for browsers unless converted to ES modules.
- If migrating to ES modules, use type="module" in index.html and .js files with import/export, keeping paths relative from project root.

Code style
- Files: src/** grouped by domain (core, game, ui, util). Follow existing naming (PascalCase for classes like Vec2, Engine; lower camelCase for functions/vars).
- Avoid global state; expose functionality via functions or simple objects. Keep side effects localized to main.js and UI handlers.
- Types: use JSDoc for function signatures and object shapes when helpful. Prefer explicit returns, avoid implicit undefined.
- Errors: guard inputs, early returns, and console.error for unexpected states; do not throw in render/update loops unless handled.
- Formatting: 2-space indent, semicolons present in repo; keep lines < 100 chars.
- Constants: UPPER_SNAKE_CASE; module-level const before functions; magic numbers -> named consts.
- Time/physics: keep update(dt) with dt in seconds; pure math in util (e.g., Vec2) without DOM/canvas access.
- UI: keep DOM queries centralized in src/ui; do not touch game state from templates directly—use small controller functions.

Git/Repo
- Add .crush directory to .gitignore (see below). Keep assets in assets/ and avoid committing large binaries.

Editor/AI rules
- No Cursor/Copilot rules detected. If added later, mirror key rules here.
