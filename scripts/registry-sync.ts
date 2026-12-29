import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createDbHandle, schema } from '@marketplace/db'
import { registryManifestSchema, releaseSnapshotSchema } from '@marketplace/registry'
import { and, eq } from 'drizzle-orm'

type ManifestItem = ReturnType<typeof registryManifestSchema.parse>[number]

/**
 * The components this sync writes. Entries with `migration` were seeded by that
 * migration and have no `release.json`.
 */
export async function readSyncCatalog(root: string): Promise<ManifestItem[]> {
  const manifest = registryManifestSchema.parse(
    JSON.parse(await readFile(resolve(root, 'packages/registry/registry.json'), 'utf8')),
  )
  return manifest.filter((item) => !item.migration)
}

/** Reads the packaged release of one component and checks it against the manifest and disk. */
export async function readSyncRelease(root: string, item: ManifestItem) {
  const releaseDir = resolve(root, 'apps/api/registry', item.slug, item.latestVersion)
  const release = releaseSnapshotSchema.parse(
    JSON.parse(await readFile(resolve(releaseDir, 'release.json'), 'utf8')),
  )
  const id = `${item.slug}@${item.latestVersion}`
  if (release.slug !== item.slug || release.version !== item.latestVersion) {
    throw new Error(`release.json of ${id} names ${release.slug}@${release.version}`)
  }
  for (const key of ['dependencies', 'registryDependencies'] as const) {
    if (JSON.stringify(release[key]) !== JSON.stringify(item[key])) {
      throw new Error(`${key} of ${id} differ from registry.json; package the release again`)
    }
  }
  for (const file of release.files) {
    const bytes = await readFile(resolve(releaseDir, file.path))
    if (createHash('sha256').update(bytes).digest('hex') !== file.checksumSha256) {
      throw new Error(`Checksum mismatch on disk for ${id}/${file.path}`)
    }
  }
  return release
}

function isNewer(version: string, than: string): boolean {
  return Bun.semver.order(version, than) > 0
}

/**
 * Adds the components and releases that the database does not have yet. It runs
 * in the production release, so it only adds: component rows keep their edits,
 * published releases never change, and `latest_version` never goes down.
 */
export async function syncRegistryCatalog(databaseUrl: string, root = process.cwd()) {
  const catalog = await readSyncCatalog(root)
  const added: string[] = []

  const handle = createDbHandle(databaseUrl)
  try {
    await handle.db.transaction(async (tx) => {
      for (const item of catalog) {
        const release = await readSyncRelease(root, item)

        await tx
          .insert(schema.components)
          .values({
            slug: item.slug,
            name: item.name,
            description: item.description,
            category: item.category,
            tags: item.tags,
            latestVersion: item.latestVersion,
            isPublished: true,
            accessTier: item.accessTier,
          })
          .onConflictDoNothing({ target: schema.components.slug })

        const [component] = await tx
          .select()
          .from(schema.components)
          .where(eq(schema.components.slug, item.slug))
          .limit(1)
        if (!component) throw new Error(`Component ${item.slug} missing after insert`)

        const [existingRelease] = await tx
          .select()
          .from(schema.componentReleases)
          .where(
            and(
              eq(schema.componentReleases.componentId, component.id),
              eq(schema.componentReleases.version, item.latestVersion),
            ),
          )
          .limit(1)

        if (existingRelease) {
          const dbFiles = await tx
            .select()
            .from(schema.componentReleaseFiles)
            .where(eq(schema.componentReleaseFiles.releaseId, existingRelease.id))
          const expected = new Map(release.files.map((f) => [f.path, f.checksumSha256]))
          const allMatch =
            dbFiles.length === expected.size &&
            dbFiles.every((row) => expected.get(row.path) === row.checksumSha256)
          if (!allMatch) {
            throw new Error(
              `Immutability violation: ${item.slug}@${item.latestVersion} differs from DB ledger`,
            )
          }
          continue
        }

        const [createdRelease] = await tx
          .insert(schema.componentReleases)
          .values({ componentId: component.id, version: item.latestVersion })
          .returning()
        if (!createdRelease)
          throw new Error(`Failed to insert release ${item.slug}@${item.latestVersion}`)

        await tx.insert(schema.componentReleaseFiles).values(
          release.files.map((f) => ({
            releaseId: createdRelease.id,
            path: f.path,
            checksumSha256: f.checksumSha256,
          })),
        )

        if (isNewer(item.latestVersion, component.latestVersion)) {
          await tx
            .update(schema.components)
            .set({ latestVersion: item.latestVersion, updatedAt: new Date() })
            .where(eq(schema.components.id, component.id))
        }
        added.push(`${item.slug}@${item.latestVersion}`)
      }
    })
    return added
  } finally {
    await handle.close()
  }
}

if (import.meta.main) {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('DATABASE_URL is required')
    process.exit(1)
  }
  const added = await syncRegistryCatalog(databaseUrl)
  console.log(`PASS: Added ${added.length} releases${added.map((id) => `\n  ${id}`).join('')}`)
}
