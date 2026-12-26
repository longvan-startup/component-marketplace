import { describe, expect, test } from 'bun:test'
import {
  checkBuiltApiBundleHasNoModuleExports,
  checkBundleFormatMatchesPackageType,
  checkExpectedMigrationWhensInJournal,
  checkIntegrationEnv,
  checkTrackedEnvFiles,
  checkWildcardCors,
} from './verify-repo-rules'

describe('verify-repo-rules', () => {
  test('flags --format=cjs to dist/index.js when package type is module', () => {
    const result = checkBundleFormatMatchesPackageType({
      packageType: 'module',
      buildScript: "bun build ./src/index.ts '--outfile=dist/index.js' '--format=cjs'",
    })
    expect(result.ok).toBe(false)
  })

  test('passes --format=esm to dist/index.js when package type is module', () => {
    const result = checkBundleFormatMatchesPackageType({
      packageType: 'module',
      buildScript: "bun build ./src/index.ts '--outfile=dist/index.js' '--format=esm'",
    })
    expect(result.ok).toBe(true)
  })

  test('flags tracked .env files but allows .env.example', () => {
    expect(checkTrackedEnvFiles(['.env.example', 'apps/api/.env.example']).ok).toBe(true)
    expect(checkTrackedEnvFiles(['.env.example', '.env']).ok).toBe(false)
    expect(checkTrackedEnvFiles(['apps/api/.env.production']).ok).toBe(false)
  })

  test('flags wildcard CORS_ORIGINS in env files', () => {
    expect(checkWildcardCors('CORS_ORIGINS=*', '.env').ok).toBe(false)
    expect(checkWildcardCors('CORS_ORIGINS=https://example.com', '.env').ok).toBe(true)
  })

  test('flags top-level module.exports in built API ESM bundle', () => {
    expect(checkBuiltApiBundleHasNoModuleExports('module.exports = app;\n').ok).toBe(false)
    expect(checkBuiltApiBundleHasNoModuleExports('export { app as default };\n').ok).toBe(true)
  })

  test('verifies EXPECTED_MIGRATION_WHENS timestamps exist in _journal.json', () => {
    const src = 'export const EXPECTED_MIGRATION_WHENS: readonly number[] = [1798079247310]'
    expect(checkExpectedMigrationWhensInJournal(src, [1798079247310]).ok).toBe(true)
    expect(checkExpectedMigrationWhensInJournal(src, [1792578271271]).ok).toBe(false)
  })

  test('flags a _journal.json migration that EXPECTED_MIGRATION_WHENS does not list', () => {
    const src = 'export const EXPECTED_MIGRATION_WHENS: readonly number[] = [1792578271271]'
    const result = checkExpectedMigrationWhensInJournal(src, [1792578271271, 1798079247310])
    expect(result.ok).toBe(false)
    expect(result.message).toContain('1798079247310')
  })

  test('flags CI runs that would silently skip integration tests', () => {
    const url = 'postgresql://postgres@127.0.0.1:5432/test'
    const redis = 'redis://127.0.0.1:6379'
    expect(checkIntegrationEnv({ TEST_DATABASE_URL: url, TEST_REDIS_URL: redis }).ok).toBe(true)
    const missing = checkIntegrationEnv({ TEST_DATABASE_URL: ' ', TEST_REDIS_URL: redis })
    expect(missing.ok).toBe(false)
    expect(missing.message).toContain('TEST_DATABASE_URL')
    expect(missing.message).not.toContain('TEST_REDIS_URL')
  })
})
