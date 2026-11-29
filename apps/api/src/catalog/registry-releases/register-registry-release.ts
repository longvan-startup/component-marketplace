import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type Database, schema } from '@marketplace/db'
import { and, eq } from 'drizzle-orm'
import { readRegistryReleaseFiles } from '../registry'
import {
  fileConflictFields,
  metadataConflictFields,
  metadataFrom,
  type RegistryComponent,
} from './registry-release-registration-checks'

const { components, componentReleases, componentReleaseFiles } = schema

export interface RegistryReleaseRegistration {
  displayName: string
  component: RegistryComponent
  files: readonly string[]
  registryRoot: string
  conflictError?: (reason: string) => Error
}

export class RegistryReleaseRegistrationConflictError extends Error {
  constructor(displayName: string, reason: string) {
    super(`${displayName} registration conflict: ${reason}`)
    this.name = 'RegistryReleaseRegistrationConflictError'
  }
}

/** Registers an exact checked-in release and its checksum ledger in a development database. */
export async function registerRegistryRelease(
  db: Database,
  definition: RegistryReleaseRegistration,
) {
  const { component, displayName, files, registryRoot } = definition
  const releaseFiles = await Promise.all(
    files.map(async (path) => {
      const bytes = await readFile(
        join(registryRoot, component.slug, component.latestVersion, path),
      )
      return { path, checksumSha256: createHash('sha256').update(bytes).digest('hex') }
    }),
  )
  await readRegistryReleaseFiles(
    registryRoot,
    component.slug,
    component.latestVersion,
    releaseFiles,
  )

  return db.transaction(async (tx) => {
    await tx.insert(components).values(component).onConflictDoNothing({ target: components.slug })

    const [existingComponent] = await tx
      .select({
        id: components.id,
        name: components.name,
        description: components.description,
        category: components.category,
        tags: components.tags,
        latestVersion: components.latestVersion,
        isPublished: components.isPublished,
        priceAmountMinor: components.priceAmountMinor,
        priceCurrency: components.priceCurrency,
        requiresPaymentForUpdate: components.requiresPaymentForUpdate,
        accessTier: components.accessTier,
        authorId: components.authorId,
      })
      .from(components)
      .where(eq(components.slug, component.slug))
      .for('update')

    if (!existingComponent) {
      throw new Error(`${displayName} registration failed: component row could not be read.`)
    }
    const conflicts = metadataConflictFields(existingComponent, metadataFrom(component))
    if (conflicts.length > 0) {
      throw (
        definition.conflictError?.(`metadata differs (${conflicts.join(', ')})`) ??
        new RegistryReleaseRegistrationConflictError(
          displayName,
          `metadata differs (${conflicts.join(', ')})`,
        )
      )
    }

    const [createdRelease] = await tx
      .insert(componentReleases)
      .values({ componentId: existingComponent.id, version: component.latestVersion })
      .onConflictDoNothing({
        target: [componentReleases.componentId, componentReleases.version],
      })
      .returning({ id: componentReleases.id })

    if (createdRelease) {
      await tx
        .insert(componentReleaseFiles)
        .values(releaseFiles.map((file) => ({ ...file, releaseId: createdRelease.id })))
      return {
        componentId: existingComponent.id,
        releaseId: createdRelease.id,
        version: component.latestVersion,
      }
    }

    const [existingRelease] = await tx
      .select({ id: componentReleases.id })
      .from(componentReleases)
      .where(
        and(
          eq(componentReleases.componentId, existingComponent.id),
          eq(componentReleases.version, component.latestVersion),
        ),
      )
      .limit(1)
    if (!existingRelease) {
      throw new Error(`${displayName} registration failed: release row could not be read.`)
    }

    const registeredFiles = await tx
      .select({
        path: componentReleaseFiles.path,
        checksumSha256: componentReleaseFiles.checksumSha256,
      })
      .from(componentReleaseFiles)
      .where(eq(componentReleaseFiles.releaseId, existingRelease.id))
    const fileConflicts = fileConflictFields(releaseFiles, registeredFiles)
    if (fileConflicts.length > 0) {
      throw (
        definition.conflictError?.(
          `release v${component.latestVersion} differs from checked-in source (${fileConflicts.join('; ')})`,
        ) ??
        new RegistryReleaseRegistrationConflictError(
          displayName,
          `release v${component.latestVersion} differs from checked-in source (${fileConflicts.join('; ')})`,
        )
      )
    }

    return {
      componentId: existingComponent.id,
      releaseId: existingRelease.id,
      version: component.latestVersion,
    }
  })
}
