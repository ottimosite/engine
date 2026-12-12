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

## Local development

The engine root contains the implementation and colocated tests; `src/` is not
used. The two build entries are:

- `index.ts` / `dist/index.js` — browser/runtime entry: collection,
  orchestration, rules, discovery, site analysis and security helpers. It
  externalises Playwright, axe-core and contracts.
- `core.ts` / `dist/core.js` — pure analysis: action dependencies/lifecycle/
  prioritisation, aggregation, comparison, health model, interaction pass,
  scoring, site intelligence, verification, web-vitals and error mapping.

`tsup` emits ESM, declarations and source maps. Rebuild after editing before
consuming the package:

```bash
npm run build
npm test
npm run typecheck
```

The app imports `@ottimo/engine/core` for presentation/comparison logic. The
API imports the root entry to run a real audit. React code must not import the
root entry; that is where Playwright/Chromium and Node-only dependencies live.
The engine has no Supabase, Netlify or application-secret dependencies.

Current coverage is 223 tests across actions, dependencies, lifecycle,
prioritisation, aggregation, comparison, verification, scoring, health,
discovery, rules, site intelligence, web vitals, interaction passes, collector
and security/SSRF behaviour. `npm run test:security` is not a separate script;
security assertions live in the main suite (`security.test.ts` and collector
tests).

## Browser/runtime notes

The root entry drives Playwright/Chromium and axe-core. Keep browser collection
separate from rule interpretation; record evidence before findings; never turn
an unavailable measurement into a score. DNS and fetch work is bounded, and
SSRF validation applies to user-supplied targets, redirects and subresources.
The API owns the production memory/timeout envelope (1024 MB/300 seconds on the
hosted free plan); the engine must stay within that envelope.

## Troubleshooting

- **Consumers see old behaviour** — rebuild `dist`; the app/API consume built
  output through file/workspace dependencies.
- **A browser-only import appears in core** — move the pure logic to `core.ts`
  and keep browser/Node dependencies in the root entry.
- **Tests that need a browser fail outside the runtime** — use the injected
  collector/fixtures and unit boundaries; do not make core depend on a browser.
- **Build fails on extensions/modules** — check `tsup` output and the package
  exports; the build emits explicit `.js` extensions and declarations.

## Contributing and license

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull-request rules. This
package is MIT licensed; see [LICENSE](LICENSE).