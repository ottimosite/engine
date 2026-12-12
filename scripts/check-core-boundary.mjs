#!/usr/bin/env node
/**
 * Build-graph boundary check for the `./core` entry.
 *
 * CONTRIBUTING.md states that core.ts is browser-free and must not pull in the
 * root entry: the root entry owns Playwright/Chromium and Node-only
 * dependencies (notably DNS resolution via `dns/promises`). This script walks
 * every module reachable from dist/core.js after `npm run build` and fails if
 * any of them imports Playwright or a Node DNS builtin, or if the graph reaches
 * dist/index.js.
 *
 * Run after a build: npm run check:core-boundary
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

const ROOT = process.cwd()
const DIST = resolve(ROOT, 'dist')
const ENTRY = resolve(DIST, 'core.js')
const BROWSER_ENTRY = resolve(DIST, 'index.js')

const FORBIDDEN_EXTERNALS = new Set([
  'playwright',
  'playwright-core',
  '@playwright/test',
  'node:dns',
  'dns',
  'node:dns/promises',
  'dns/promises',
])

const IMPORT_RE = /\bimport\s+(?:[^'";]*?\sfrom\s*)?['"]([^'"]+)['"]/g
const EXPORT_FROM_RE = /\bexport\s+(?:[^'";]*?\sfrom\s*)?['"]([^'"]+)['"]/g
const DYNAMIC_IMPORT_RE = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g

const specifiersOf = (source) => {
  const specs = new Set()
  for (const pattern of [IMPORT_RE, EXPORT_FROM_RE, DYNAMIC_IMPORT_RE]) {
    for (const match of source.matchAll(pattern)) specs.add(match[1])
  }
  return [...specs]
}

const resolveSpecifier = (fromFile, specifier) => {
  if (!specifier.startsWith('.') && !specifier.startsWith('/')) return null
  const base = resolve(dirname(fromFile), specifier)
  const candidates = [base, `${base}.js`, resolve(base, 'index.js')]
  return candidates.find((candidate) => existsSync(candidate)) ?? null
}

if (!existsSync(ENTRY)) {
  console.error('core boundary: dist/core.js not found; run `npm run build` first.')
  process.exit(1)
}

const visited = new Set()
const violations = []
const browserReachability = []

const walk = (file) => {
  if (visited.has(file)) return
  visited.add(file)

  if (file === BROWSER_ENTRY) {
    browserReachability.push(relative(ROOT, file))
    violations.push({
      file: relative(ROOT, file),
      specifier: '(browser entry)',
      reason: 'core graph reaches dist/index.js, which owns Playwright/Node DNS',
    })
  }

  const source = readFileSync(file, 'utf8')
  for (const specifier of specifiersOf(source)) {
    const resolved = resolveSpecifier(file, specifier)

    if (!resolved) {
      if (FORBIDDEN_EXTERNALS.has(specifier)) {
        violations.push({
          file: relative(ROOT, file),
          specifier,
          reason: 'forbidden external dependency',
        })
      }
      continue
    }

    walk(resolved)
  }
}

walk(ENTRY)

const externalImports = new Set()
const browserEntrySource = existsSync(BROWSER_ENTRY) ? readFileSync(BROWSER_ENTRY, 'utf8') : ''
for (const specifier of specifiersOf(browserEntrySource)) {
  if (!specifier.startsWith('.') && !specifier.startsWith('/')) externalImports.add(specifier)
}

console.log(`core boundary: ${relative(ROOT, ENTRY)}`)
console.log(`  modules reachable: ${visited.size}`)

if (browserReachability.length > 0) {
  console.log(`  browser entry reached: ${browserReachability.join(', ')}`)
}

if (violations.length > 0) {
  console.error('\ncore boundary FAILED: built core graph contains forbidden dependencies.')
  for (const violation of violations) {
    console.error(`  ${violation.file} -> ${violation.specifier} (${violation.reason})`)
  }
  process.exit(1)
}

const notable = [...externalImports].filter((specifier) =>
  /playwright|dns|net/.test(specifier),
)
if (notable.length > 0) {
  console.log(`  browser entry externals: ${notable.join(', ')}`)
}

console.log('PASS: built core has no Playwright or Node DNS imports and does not reach the browser entry.')