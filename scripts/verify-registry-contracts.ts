#!/usr/bin/env bun
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { registryManifestSchema } from '@marketplace/registry'
import { type ContractRuleResult, checkComponentContract } from './registry-contract-rules'

const ROOT_DIR = resolve(import.meta.dir, '..')

// Components that existed before the contract rule. Never add a slug here.
// Writing a contract for one means removing it from this list in the same PR.
export const CONTRACT_PENDING_SLUGS: ReadonlySet<string> = new Set([
  'image-accordion',
  'stone-skip',
  'stacked-bars',
  'glass-bubble',
  'vernier-ruler',
  'paper-fold',
  'vinyl-sleeve',
  'command-vault',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
  'rotary-knob',
  'hold-to-confirm',
  'live-order-book',
  'spring-file-stack',
  'sand-earth-globe',
  'glyph-morph-cube',
  'still-pond-ripple',
  'fluid-ink-ribbon',
  'mono-color-curtain',
  'kinetic-otp-vault',
  'tactile-controls',
  'sculpted-buttons',
  'vietqr-transfer-pad',
  'balance-vault-card',
  'manga-spread-reader',
  'manga-volume-shelf',
  'tactile-volume-slider',
  'studio-eq-mixer',
  'spectrum-audio-player',
  'pixel-dissolve-reveal',
  'pixel-ripple-grid',
  'pixel-matrix-board',
  'pixel-weather-diorama',
  'pixel-retro-controls',
  'pixel-slide-stream',
])

function readSources(dir: string): { source: string; tests: string[] } {
  if (!existsSync(dir)) return { source: '', tests: [] }
  const files = readdirSync(dir)
    .filter((name) => /\.tsx?$/.test(name))
    .sort()
    .map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }))
  const isTest = (name: string) => /\.test\.tsx?$/.test(name)
  return {
    source: files
      .filter((file) => !isTest(file.name))
      .map((file) => file.text)
      .join('\n'),
    tests: files.filter((file) => isTest(file.name)).map((file) => file.text),
  }
}

export function runRegistryContractChecks(
  rootDir: string = ROOT_DIR,
  pending: ReadonlySet<string> = CONTRACT_PENDING_SLUGS,
): ContractRuleResult[] {
  const manifest = JSON.parse(
    readFileSync(join(rootDir, 'packages/registry/registry.json'), 'utf8'),
  )
  const results: ContractRuleResult[] = []
  let waiting = 0
  for (const { slug } of registryManifestSchema.parse(manifest)) {
    const dir = join(rootDir, 'packages/registry/src', slug)
    const metaPath = join(dir, 'meta.json')
    const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : null
    if (pending.has(slug)) {
      if (meta?.contract === undefined) {
        waiting += 1
        continue
      }
      results.push({
        rule: `contract-pending:${slug}`,
        ok: false,
        message: `"${slug}" now has a contract. Remove it from CONTRACT_PENDING_SLUGS.`,
      })
    }
    const { source, tests } = readSources(dir)
    results.push(checkComponentContract(slug, meta, source, tests))
  }
  results.push({
    rule: 'registry-contracts',
    ok: true,
    message: `${waiting} older component(s) still without a contract.`,
  })
  return results
}

if (import.meta.main) {
  const results = runRegistryContractChecks()
  for (const { ok, rule, message } of results) {
    if (ok) console.log(`[PASS] ${rule}: ${message}`)
    else console.error(`[ERROR] ${rule}: ${message}`)
  }
  if (results.some((result) => !result.ok)) process.exit(1)
}
