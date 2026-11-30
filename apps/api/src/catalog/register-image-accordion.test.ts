import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type Database, type DatabaseHandle, schema } from '@marketplace/db'
import { eq } from 'drizzle-orm'
import {
  ImageAccordionRegistrationConflictError,
  registerImageAccordion,
} from './register-image-accordion'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const ROLLBACK = new Error('Rollback Image Accordion registration test transaction')

describeIntegration('registerImageAccordion (PostgreSQL integration)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle | undefined

  beforeAll(async () => {
    const dbDir = new URL('../../../../packages/db', import.meta.url).pathname
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: dbDir,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
  })

  afterAll(async () => {
    await dbHandle?.close()
  })

  async function withRollback<T>(run: (db: Database) => Promise<T>): Promise<T> {
    if (!dbHandle) throw new Error('TEST_DATABASE_URL did not create a database handle')
    let result: T | undefined
    try {
      await dbHandle.db.transaction(async (tx) => {
        result = await run(tx as unknown as Database)
        throw ROLLBACK
      })
    } catch (error) {
      if (error !== ROLLBACK) throw error
    }
    if (result === undefined) throw new Error('Image Accordion test transaction did not run')
    return result
  }

  test('identical metadata and checksums are a no-op on repeat registration', async () => {
    await withRollback(async (db) => {
      const first = await registerImageAccordion(db)
      const componentBefore = await db
        .select()
        .from(schema.components)
        .where(eq(schema.components.id, first.componentId))
      const releasesBefore = await db
        .select()
        .from(schema.componentReleases)
        .where(eq(schema.componentReleases.componentId, first.componentId))
      const filesBefore = await db
        .select()
        .from(schema.componentReleaseFiles)
        .where(eq(schema.componentReleaseFiles.releaseId, first.releaseId))

      const second = await registerImageAccordion(db)
      const componentAfter = await db
        .select()
        .from(schema.components)
        .where(eq(schema.components.id, first.componentId))
      const releasesAfter = await db
        .select()
        .from(schema.componentReleases)
        .where(eq(schema.componentReleases.componentId, first.componentId))
      const filesAfter = await db
        .select()
        .from(schema.componentReleaseFiles)
        .where(eq(schema.componentReleaseFiles.releaseId, first.releaseId))

      expect(second).toEqual(first)
      expect(componentAfter).toEqual(componentBefore)
      expect(releasesAfter).toEqual(releasesBefore)
      expect(filesAfter).toEqual(filesBefore)
      expect(filesAfter.length).toBeGreaterThan(0)
      return first
    })
  })

  test('metadata conflicts are explicit and never publish or alter an existing row', async () => {
    await withRollback(async (db) => {
      const registration = await registerImageAccordion(db)
      await db
        .update(schema.components)
        .set({
          description: 'An existing description that must remain unchanged.',
          isPublished: false,
        })
        .where(eq(schema.components.id, registration.componentId))

      const before = await db
        .select()
        .from(schema.components)
        .where(eq(schema.components.id, registration.componentId))
      const releasesBefore = await db
        .select()
        .from(schema.componentReleases)
        .where(eq(schema.componentReleases.componentId, registration.componentId))

      await expect(registerImageAccordion(db)).rejects.toBeInstanceOf(
        ImageAccordionRegistrationConflictError,
      )
      await expect(registerImageAccordion(db)).rejects.toThrow('description, isPublished')

      const after = await db
        .select()
        .from(schema.components)
        .where(eq(schema.components.id, registration.componentId))
      const releases = await db
        .select()
        .from(schema.componentReleases)
        .where(eq(schema.componentReleases.componentId, registration.componentId))

      expect(after).toEqual(before)
      expect(after[0]?.isPublished).toBe(false)
      expect(releases).toEqual(releasesBefore)
      return registration.componentId
    })
  })

  test('a checksum conflict identifies the file and preserves the old ledger', async () => {
    await withRollback(async (db) => {
      const registration = await registerImageAccordion(db)
      const [existingFile] = await db
        .select({
          id: schema.componentReleaseFiles.id,
          path: schema.componentReleaseFiles.path,
        })
        .from(schema.componentReleaseFiles)
        .where(eq(schema.componentReleaseFiles.releaseId, registration.releaseId))
        .limit(1)
      if (!existingFile) throw new Error('Failed to find a registered release file')

      await db
        .update(schema.componentReleaseFiles)
        .set({ checksumSha256: '0'.repeat(64) })
        .where(eq(schema.componentReleaseFiles.id, existingFile.id))
      const before = await db
        .select()
        .from(schema.componentReleaseFiles)
        .where(eq(schema.componentReleaseFiles.releaseId, registration.releaseId))

      await expect(registerImageAccordion(db)).rejects.toBeInstanceOf(
        ImageAccordionRegistrationConflictError,
      )
      await expect(registerImageAccordion(db)).rejects.toThrow(existingFile.path)

      const after = await db
        .select()
        .from(schema.componentReleaseFiles)
        .where(eq(schema.componentReleaseFiles.releaseId, registration.releaseId))
      expect(after).toEqual(before)
      return registration.releaseId
    })
  })
})
