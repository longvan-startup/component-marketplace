import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { readVerifiedRegistryRelease } from '../registry'
import { GLASS_BUBBLE_FILES } from './register-glass-bubble'

const sourceFiles = [
  {
    slug: 'image-accordion',
    files: ['LICENSE.txt', 'README.md', 'image-accordion.css', 'image-accordion.tsx'],
  },
  {
    slug: 'stone-skip',
    files: [
      'LICENSE.txt',
      'README.md',
      'THIRD_PARTY.md',
      'stone-skip.css',
      'stone-skip-physics.ts',
      'stone-skip-scene.tsx',
      'stone-skip.tsx',
    ],
  },
  {
    slug: 'stacked-bars',
    files: [
      'LICENSE.txt',
      'README.md',
      'stacked-bars.css',
      'stacked-bars-data.ts',
      'stacked-bars.tsx',
    ],
  },
  { slug: 'glass-bubble', files: GLASS_BUBBLE_FILES },
]

const craftReleases = [
  { slug: 'vernier-ruler', version: '1.0.0' },
  { slug: 'vinyl-sleeve', version: '1.0.0' },
  { slug: 'paper-fold', version: '1.0.0' },
  { slug: 'command-vault', version: '1.0.0' },
  { slug: 'split-flap', version: '1.0.0' },
  { slug: 'market-candle-chart', version: '1.0.0' },
  { slug: 'metallic-card', version: '1.0.0' },
  { slug: 'glass-bubble', version: '1.1.0' },
]

test('production seed checksums match every checked-in catalog release file', async () => {
  const migrationUrl = new URL(
    '../../../../../packages/db/drizzle/0009_production_catalog_seed.sql',
    import.meta.url,
  )
  const migration = await readFile(migrationUrl, 'utf8')

  for (const release of sourceFiles) {
    for (const path of release.files) {
      const sourceUrl = new URL(`../../../registry/${release.slug}/1.0.0/${path}`, import.meta.url)
      const source = await readFile(sourceUrl)
      const checksum = createHash('sha256').update(source).digest('hex')
      expect(migration).toContain(`('${release.slug}', '1.0.0', '${path}', '${checksum}')`)
    }
  }
})

test('craft catalog seed checksums match checked-in bundles and pass registry integrity checks', async () => {
  const migrationUrl = new URL(
    '../../../../../packages/db/drizzle/0012_craft_catalog_seed.sql',
    import.meta.url,
  )
  const migration = await readFile(migrationUrl, 'utf8')
  const registryRoot = fileURLToPath(new URL('../../../registry/', import.meta.url))

  for (const release of craftReleases) {
    const dirUrl = new URL(`../../../registry/${release.slug}/${release.version}/`, import.meta.url)
    const names = (await readdir(dirUrl)).sort()
    expect(names).toContain('LICENSE.txt')
    expect(names).toContain('README.md')

    const records: { path: string; checksumSha256: string }[] = []
    for (const path of names) {
      const bytes = await readFile(new URL(path, dirUrl))
      const checksum = createHash('sha256').update(bytes).digest('hex')
      expect(migration).toContain(
        `('${release.slug}', '${release.version}', '${path}', '${checksum}')`,
      )
      records.push({ path, checksumSha256: checksum })
    }

    const verified = await readVerifiedRegistryRelease(
      registryRoot,
      release.slug,
      release.version,
      records,
    )
    expect(verified.files.length).toBe(records.length)
  }
})
