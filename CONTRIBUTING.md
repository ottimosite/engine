# Contributing to @ottimo/engine

The engine owns measurement and analysis. It has a browser-free core
(`core.ts`) and a browser/runtime root entry (`index.ts`). React may import
`core`; it must not import the root entry because that entry contains
Playwright/Chromium and Node-only dependencies. The API invokes the root entry.

## Local setup

```bash
npm install
npm run build
npm test
npm run typecheck
```

The root contains the implementation and colocated tests; `src/` is not used.
`tsup` emits ESM, declarations and source maps for `index.ts` and `core.ts`.
Rebuild after editing before consuming the package. The app imports
`@ottimo/engine/core`; the API imports the root entry.

Current coverage is 223 tests across actions, dependencies, lifecycle,
prioritisation, aggregation, comparison, verification, scoring, health,
discovery, rules, site intelligence, web vitals, interaction passes, collector
and security/SSRF behavior.

## Pull requests

A change is ready when build, tests and typecheck pass. Keep browser collection
separate from rule interpretation; record evidence before findings; never turn
an unavailable measurement into a guessed value. Keep React unaware of
Playwright/Chromium/Node-only APIs. Add unit coverage for pure rules and
security behavior, and integration coverage against local fixtures before adding
external-site dependencies.

If a change affects the memory/timeout envelope or SSRF/DNS/fetch bounds, call
that out in the PR. The API owns the production 1024 MB/300-second envelope;
the engine must stay within it.

Documentation changes go through the same branch → PR → CI flow and should keep
this README accurate to the entries, build outputs and consumers.

## License

This package is MIT licensed. See `LICENSE`. By contributing, you agree that
your contributions are licensed under the same MIT license.