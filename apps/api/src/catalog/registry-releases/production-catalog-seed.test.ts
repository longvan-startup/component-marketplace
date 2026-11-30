import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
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
