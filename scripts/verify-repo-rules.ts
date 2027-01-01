#!/usr/bin/env bun
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { checkUiTells, isCheckedScreen } from './ui-tells'

const ROOT_DIR = resolve(import.meta.dir, '..')

export type RuleResult = {
  rule: string
  ok: boolean
  message: string
}

export function checkBundleFormatMatchesPackageType(options: {
  packageType: string | undefined
  buildScript: string
}): RuleResult {
  const isEsmPackage = options.packageType === 'module'
  const usesCjsFormat = /--format=cjs\b/.test(options.buildScript)
  const usesJsOutfile = /--outfile=dist\/index\.js\b/.test(options.buildScript)

  if (isEsmPackage && usesCjsFormat && usesJsOutfile) {
    return {
      rule: 'api-bundle-format',
      ok: false,
      message:
        'apps/api/package.json has "type": "module" but build-vercel.mjs outputs --format=cjs to dist/index.js. Use --format=esm (or .cjs) so Node.js on Vercel does not fail with ReferenceError: module is not defined in ES module scope.',
    }
  }

  return {
    rule: 'api-bundle-format',
    ok: true,
    message: 'API bundle format matches apps/api/package.json module type.',
  }
}

export function checkWildcardCors(envContent: string, fileLabel: string): RuleResult {
  const hasWildcard = /^\s*CORS_ORIGINS\s*=\s*['"]?\*['"]?\s*$/im.test(envContent)
  if (hasWildcard) {
    return {
      rule: 'no-wildcard-cors',
      ok: false,
      message: `Wildcard CORS_ORIGINS detected in ${fileLabel}. Specify explicit trusted origins.`,
    }
  }
  return {
    rule: 'no-wildcard-cors',
    ok: true,
    message: `No wildcard CORS_ORIGINS in ${fileLabel}.`,
  }
}

export function checkTrackedEnvFiles(trackedFiles: string[]): RuleResult {
  const leaked = trackedFiles.filter((file) => {
    const base = file.split('/').pop() ?? file
    if (base === '.env.example') return false
    return base === '.env' || /^\.env\./.test(base)
  })
  if (leaked.length > 0) {
    return {
      rule: 'no-tracked-env',
      ok: false,
      message: `Tracked environment file(s) found in git: ${leaked.join(', ')}. Secrets must never be committed.`,
    }
  }
  return {
    rule: 'no-tracked-env',
    ok: true,
    message: 'No .env files tracked in git (only .env.example allowed).',
  }
}

export function checkBuiltApiBundleHasNoModuleExports(bundleContent: string): RuleResult {
  if (/^module\.exports\s*=/m.test(bundleContent)) {
    return {
      rule: 'api-dist-esm-safe',
      ok: false,
      message:
        'apps/api/dist/index.js contains top-level module.exports, which crashes under Node.js ESM ("type": "module").',
    }
  }
  return {
    rule: 'api-dist-esm-safe',
    ok: true,
    message: 'apps/api/dist/index.js has no top-level module.exports.',
  }
}

export function checkExpectedMigrationWhensInJournal(
  dbIndexSource: string,
  journalWhens: number[],
): RuleResult {
  const match = dbIndexSource.match(/EXPECTED_MIGRATION_WHENS[^=]*=\s*\[([\s\S]*?)\]/)
  if (!match?.[1]) {
    return {
      rule: 'db-migration-whens-sync',
      ok: false,
      message: 'Could not locate EXPECTED_MIGRATION_WHENS in packages/db/src/index.ts.',
    }
  }
  const declared = [...match[1].matchAll(/\b\d{13}\b/g)].map((m) => Number(m[0]))
  const known = new Set(journalWhens)
  const unknown = declared.filter((when) => !known.has(when))
  if (unknown.length > 0) {
    return {
      rule: 'db-migration-whens-sync',
      ok: false,
      message: `EXPECTED_MIGRATION_WHENS contains timestamp(s) missing from _journal.json: ${unknown.join(', ')}.`,
    }
  }
  // Without this direction /health/db reports "connected" while a migration is pending.
  const declaredSet = new Set(declared)
  const undeclared = journalWhens.filter((when) => !declaredSet.has(when))
  if (undeclared.length > 0) {
    return {
      rule: 'db-migration-whens-sync',
      ok: false,
      message: `_journal.json contains timestamp(s) missing from EXPECTED_MIGRATION_WHENS in packages/db/src/index.ts: ${undeclared.join(', ')}.`,
    }
  }
  return {
    rule: 'db-migration-whens-sync',
    ok: true,
    message: `All ${declared.length} EXPECTED_MIGRATION_WHENS timestamps match _journal.json.`,
  }
}

/** Integration suites use `describe.skip` without these, so CI must fail instead of going green. */
export function checkIntegrationEnv(env: Record<string, string | undefined>): RuleResult {
  const missing = ['TEST_DATABASE_URL', 'TEST_REDIS_URL'].filter((name) => !env[name]?.trim())
  if (missing.length > 0) {
    return {
      rule: 'integration-env',
      ok: false,
      message: `${missing.join(', ')} unset: integration tests would be skipped silently.`,
    }
  }
  return {
    rule: 'integration-env',
    ok: true,
    message: 'TEST_DATABASE_URL and TEST_REDIS_URL are set, integration tests will run.',
  }
}

export function runAllChecks(rootDir: string = ROOT_DIR): RuleResult[] {
  const results: RuleResult[] = []

  const gitLs = spawnSync('git', ['ls-files'], { cwd: rootDir, encoding: 'utf8' })
  if (gitLs.status === 0) {
    const tracked = gitLs.stdout.split('\n').filter(Boolean)
    results.push(checkTrackedEnvFiles(tracked))
    const screens = tracked.filter(
      (file) => isCheckedScreen(file) && existsSync(join(rootDir, file)),
    )
    results.push(
      checkUiTells(
        screens.map((path) => ({ path, source: readFileSync(join(rootDir, path), 'utf8') })),
      ),
    )
  }

  for (const rel of ['.env', '.env.local', '.env.production', 'apps/api/.env']) {
    const full = join(rootDir, rel)
    if (existsSync(full)) {
      results.push(checkWildcardCors(readFileSync(full, 'utf8'), rel))
    }
  }

  const apiPkgPath = join(rootDir, 'apps/api/package.json')
  const buildScriptPath = join(rootDir, 'apps/api/scripts/build-vercel.mjs')
  if (existsSync(apiPkgPath) && existsSync(buildScriptPath)) {
    const apiPkg = JSON.parse(readFileSync(apiPkgPath, 'utf8')) as { type?: string }
    const buildScript = readFileSync(buildScriptPath, 'utf8')
    results.push(
      checkBundleFormatMatchesPackageType({
        packageType: apiPkg.type,
        buildScript,
      }),
    )

    const distPath = join(rootDir, 'apps/api/dist/index.js')
    if (apiPkg.type === 'module' && existsSync(distPath)) {
      results.push(checkBuiltApiBundleHasNoModuleExports(readFileSync(distPath, 'utf8')))
    }
  }

  const dbIndexPath = join(rootDir, 'packages/db/src/index.ts')
  const journalPath = join(rootDir, 'packages/db/drizzle/meta/_journal.json')
  if (existsSync(dbIndexPath) && existsSync(journalPath)) {
    const journal = JSON.parse(readFileSync(journalPath, 'utf8')) as {
      entries: Array<{ when: number }>
    }
    results.push(
      checkExpectedMigrationWhensInJournal(
        readFileSync(dbIndexPath, 'utf8'),
        journal.entries.map((entry) => entry.when),
      ),
    )
  }

  return results
}

if (import.meta.main) {
  const results = runAllChecks()
  let hasErrors = false
  for (const result of results) {
    const tag = result.ok ? '[PASS]' : '[ERROR]'
    const line = `${tag} ${result.rule}: ${result.message}`
    if (result.ok) {
      console.log(line)
    } else {
      console.error(line)
      hasErrors = true
    }
  }
  if (hasErrors) {
    process.exit(1)
  }
}
