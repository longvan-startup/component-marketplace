import { expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const repoRoot = new URL('../../../../../', import.meta.url)

/**
 * Production gets its release rows from migrations only. A component in the
 * manifest without them is listed in the catalog but cannot be installed.
 */
test('every manifest release has its file ledger in a migration', async () => {
  const manifest = JSON.parse(
    await readFile(new URL('packages/registry/registry.json', repoRoot), 'utf8'),
  ) as Array<{ slug: string; latestVersion: string }>
  const drizzle = fileURLToPath(new URL('packages/db/drizzle/', repoRoot))
  const migrations = (
    await Promise.all(
      (
        await readdir(drizzle)
      )
        .filter((name) => name.endsWith('.sql'))
        .map((name) => readFile(`${drizzle}/${name}`, 'utf8')),
    )
  ).join('\n')

  const missing: string[] = []
  for (const { slug, latestVersion } of manifest) {
    const releaseDir = new URL(`apps/api/registry/${slug}/${latestVersion}/`, repoRoot)
    for (const path of await readdir(releaseDir)) {
      if (path === 'release.json') continue
      if (!migrations.includes(`('${slug}', '${latestVersion}', '${path}', '`)) {
        missing.push(`${slug}@${latestVersion}/${path}`)
      }
    }
  }
  expect(missing).toEqual([])
})
