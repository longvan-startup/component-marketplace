#!/usr/bin/env bun
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { registryManifestSchema, type WebDesignMeta, webDesignSchema } from '@marketplace/registry'
import {
  checkBatchDiversity,
  checkComposableKitApi,
  checkDesignMetaRequired,
  checkFontHygiene,
  checkNoAiClicheCopy,
  checkNoBrandBleed,
  checkNoChromeSandwich,
  checkNoTemplateShell,
  type DiversityRuleResult,
} from './registry-diversity-rules'

export {
  checkBatchDiversity,
  checkComposableKitApi,
  checkDesignMetaRequired,
  checkFontHygiene,
  checkNoAiClicheCopy,
  checkNoBrandBleed,
  checkNoChromeSandwich,
  checkNoTemplateShell,
  type DiversityRuleResult,
}

const ROOT_DIR = resolve(import.meta.dir, '..')

// Never add new slugs here. Remove a slug when redesigning it to meet current rules.
export const LEGACY_GRANDFATHERED_SLUGS: ReadonlySet<string> = new Set([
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
  'pixel-slide-stream',
])

function readComponentSources(dir: string): string {
  if (!existsSync(dir)) return ''
  return readdirSync(dir)
    .filter((name) => /\.(tsx|ts|css)$/.test(name) && !/\.test\./.test(name))
    .sort()
    .map((name) => readFileSync(join(dir, name), 'utf8'))
    .join('\n')
}

export function runRegistryDiversityChecks(rootDir: string = ROOT_DIR): DiversityRuleResult[] {
  const manifestPath = join(rootDir, 'packages/registry/registry.json')
  if (!existsSync(manifestPath)) {
    return [
      {
        rule: 'registry-manifest',
        ok: false,
        message: 'packages/registry/registry.json not found.',
      },
    ]
  }
  const items = registryManifestSchema.parse(JSON.parse(readFileSync(manifestPath, 'utf8')))
  const newItems = items.filter((item) => !LEGACY_GRANDFATHERED_SLUGS.has(item.slug))
  if (newItems.length === 0) {
    return [
      {
        rule: 'registry-diversity',
        ok: true,
        message: `0 non-legacy components to check (${items.length} grandfathered).`,
      },
    ]
  }

  const results: DiversityRuleResult[] = []
  const validatedForBatch: Array<{ slug: string; design: WebDesignMeta }> = []
  for (const item of newItems) {
    const compDir = join(rootDir, 'packages/registry/src', item.slug)
    const metaPath = join(compDir, 'meta.json')
    const rawMeta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : null
    const metaResult = checkDesignMetaRequired(item.slug, rawMeta)
    results.push(metaResult)
    const parsedDesign = metaResult.ok
      ? webDesignSchema.parse((rawMeta as { design: unknown }).design)
      : undefined
    if (parsedDesign) validatedForBatch.push({ slug: item.slug, design: parsedDesign })
    const source = readComponentSources(compDir)
    results.push(checkNoTemplateShell(item.slug, source))
    results.push(checkNoBrandBleed(item.slug, source, parsedDesign))
    results.push(checkNoChromeSandwich(item.slug, source))
    results.push(checkNoAiClicheCopy(item.slug, source))
    results.push(checkFontHygiene(item.slug, source, parsedDesign))
    results.push(checkComposableKitApi(item.slug, source))
  }
  results.push(checkBatchDiversity(validatedForBatch))
  return results
}

if (import.meta.main) {
  const results = runRegistryDiversityChecks()
  let hasErrors = false
  for (const result of results) {
    const line = `${result.ok ? '[PASS]' : '[ERROR]'} ${result.rule}: ${result.message}`
    if (result.ok) console.log(line)
    else {
      console.error(line)
      hasErrors = true
    }
  }
  if (hasErrors) process.exit(1)
}
