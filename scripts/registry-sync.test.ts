import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createDbHandle, schema } from '@marketplace/db'
import { eq } from 'drizzle-orm'
import { readSyncCatalog, readSyncRelease, syncRegistryCatalog } from './registry-sync'

const REPO_ROOT = resolve(import.meta.dir, '..')
const DB_URL = process.env.TEST_DATABASE_URL
const SLUG = 'sync-fixture'

test('every component without a seed migration has a release the sync can publish', async () => {
  const catalog = await readSyncCatalog(REPO_ROOT)
  expect(catalog.length).toBeGreaterThanOrEqual(12)
  for (const item of catalog) {
    await expect(readSyncRelease(REPO_ROOT, item)).resolves.toMatchObject({ slug: item.slug })
  }
})

/** A repository root holding one component at `version`. */
async function writeFixture(root: string, version: string): Promise<void> {
  const content = `export const version = '${version}'\n`
  const releaseDir = join(root, 'apps/api/registry', SLUG, version)
  await mkdir(releaseDir, { recursive: true })
  await mkdir(join(root, 'packages/registry'), { recursive: true })
  await writeFile(join(releaseDir, 'index.tsx'), content)
  await writeFile(
    join(releaseDir, 'release.json'),
    JSON.stringify({
      slug: SLUG,
      version,
      files: [
        { path: 'index.tsx', checksumSha256: createHash('sha256').update(content).digest('hex') },
      ],
    }),
  )
  await writeFile(
    join(root, 'packages/registry/registry.json'),
    JSON.stringify([
      {
        slug: SLUG,
        name: 'Sync Fixture',
        category: 'tool',
        accessTier: 'free',
        latestVersion: version,
        entry: 'index.tsx',
        exportName: 'SyncFixture',
      },
    ]),
  )
}

describe.skipIf(!DB_URL)('registry sync (requires TEST_DATABASE_URL)', () => {
  const handle = createDbHandle(DB_URL ?? 'postgres://localhost/unused')
  const bySlug = eq(schema.components.slug, SLUG)

  // CI hands the tests an empty database; each suite migrates it for itself.
  beforeAll(() => {
    const migrate = Bun.spawnSync(['bun', 'run', 'db:migrate'], {
      cwd: resolve(REPO_ROOT, 'packages/db'),
      env: { ...process.env, DATABASE_URL: DB_URL },
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
  })

  afterAll(async () => {
    if (DB_URL) await handle.db.delete(schema.components).where(bySlug)
    await handle.close()
  })

  test('adds what is missing and leaves admin edits and newer versions alone', async () => {
    const root = await mkdtemp(join(tmpdir(), 'luva-sync-'))
    const row = async () => (await handle.db.select().from(schema.components).where(bySlug))[0]
    const url = DB_URL ?? ''
    try {
      await handle.db.delete(schema.components).where(bySlug)

      await writeFixture(root, '1.0.0')
      expect(await syncRegistryCatalog(url, root)).toEqual([`${SLUG}@1.0.0`])
      expect(await syncRegistryCatalog(url, root)).toEqual([])

      await handle.db.update(schema.components).set({ name: 'Edited by admin' }).where(bySlug)
      await writeFixture(root, '1.1.0')
      expect(await syncRegistryCatalog(url, root)).toEqual([`${SLUG}@1.1.0`])
      expect(await row()).toMatchObject({ name: 'Edited by admin', latestVersion: '1.1.0' })

      await writeFixture(root, '1.0.5')
      expect(await syncRegistryCatalog(url, root)).toEqual([`${SLUG}@1.0.5`])
      expect((await row())?.latestVersion).toBe('1.1.0')
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
