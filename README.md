# @ottimo/engine

The Ottimo audit engine, split into a browser-free core and a browser entry.

- `@ottimo/engine/core` — pure analysis: actions, dependencies, lifecycle,
  prioritisation, comparison, verification, scoring, health, web-vitals and
  error mapping. No Playwright, no Node DNS, no filesystem.
- `@ottimo/engine` — rendered collection and orchestration: Playwright/Chromium,
  axe-core, SSRF-checked discovery and navigation, rules, and the engine that
  turns page snapshots into findings and a report.

React code may import `core` for presentation and comparison logic. It must not
import the root entry: that is where the browser and Node dependencies live.
The API invokes the root entry.

The engine owns measurement and analysis. It does not own accounts, persistence,
billing, or UI. Unknown measurements stay unavailable; it never invents scores.

## Commands

```bash
npm install
npm run build
npm test
npm run typecheck
```