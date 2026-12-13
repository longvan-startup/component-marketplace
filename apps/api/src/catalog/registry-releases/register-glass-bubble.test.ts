import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type Database, type DatabaseHandle, schema } from '@marketplace/db'
import { eq } from 'drizzle-orm'
import {
  GLASS_BUBBLE_LATEST_FILES,
  GLASS_BUBBLE_RELEASE,
  registerGlassBubble,
} from './register-glass-bubble'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const ROLLBACK = new Error('Rollback Glass Bubble registration test transaction')

describeIntegration('registerGlassBubble (PostgreSQL integration)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle | undefined

  beforeAll(async () => {
    const dbDir = new URL('../../../../../packages/db', import.meta.url).pathname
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

  test('registers the published Pro row, zero-valued amount, and source ledger', async () => {
    if (!dbHandle) throw new Error('TEST_DATABASE_URL did not create a database handle')
    try {
      await dbHandle.db.transaction(async (tx) => {
        const first = await registerGlassBubble(tx as unknown as Database)
        const second = await registerGlassBubble(tx as unknown as Database)
        const [component] = await tx
          .select()
          .from(schema.components)
          .where(eq(schema.components.id, first.componentId))
        const releases = await tx
          .select()
          .from(schema.componentReleases)
          .where(eq(schema.componentReleases.componentId, first.componentId))
        const files = await tx
          .select()
          .from(schema.componentReleaseFiles)
          .where(eq(schema.componentReleaseFiles.releaseId, first.releaseId))

        expect(second).toEqual(first)
        expect(component?.slug).toBe(GLASS_BUBBLE_RELEASE.slug)
        expect(component?.accessTier).toBe('pro')
        expect(component?.priceAmountMinor).toBe(0)
        expect(component?.priceCurrency).toBe('VND')
        expect(component?.requiresPaymentForUpdate).toBe(false)
        // 1.0.0 comes from migration 0009, 1.1.0 from 0012.
        expect(releases.map((release) => release.version).sort()).toEqual(['1.0.0', '1.1.0'])
        expect(files.map((file) => file.path).sort()).toEqual([...GLASS_BUBBLE_LATEST_FILES].sort())
        throw ROLLBACK
      })
    } catch (error) {
      if (error !== ROLLBACK) throw error
    }
  })
})
