import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: { index: './index.ts', core: './core.ts' },
    format: ['esm'],
    target: 'node22',
    platform: 'node',
    dts: true,
    clean: true,
    sourcemap: true,
    external: ['@ottimo/contracts', 'playwright', 'axe-core'],
  },
])