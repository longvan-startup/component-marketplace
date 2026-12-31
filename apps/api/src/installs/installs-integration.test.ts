import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { eq, inArray } from 'drizzle-orm'

import { getMonthlyInstallers } from './monthly-installers'
import { recordComponentInstall } from './record-install'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const { components, componentInstallers, componentInstallHourly, installerMonthlyTotals } = schema

const SLUGS = ['install-count-a', 'install-count-b']
const ANN = 'a'.repeat(64)
const BOB = 'b'.repeat(64)
// A far month, so rows other suites write today never mix in.
const MAY = new Date('2031-05-20T10:00:00Z')
const JUNE = new Date('2031-06-02T10:00:00Z')

describeIntegration('install counting (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let db: DatabaseHandle
  let first = ''
  let second = ''

  const clear = async () => {
    await db.db.delete(componentInstallers)
    await db.db.delete(installerMonthlyTotals)
    await db.db.delete(components).where(inArray(components.slug, SLUGS))
  }
  const install = (componentId: string, installerKey: string, now: Date) =>
    recordComponentInstall(db, { componentId, installerKey, now })
  const installCount = async (id: string) => {
    const rows = await db.db.select().from(components).where(eq(components.id, id))
    return rows[0]?.installCount
  }

  beforeAll(() => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: new URL('../../../../packages/db', import.meta.url).pathname,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
    db = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
  })

  beforeEach(async () => {
    await clear()
    const rows = await db.db
      .insert(components)
      .values(
        SLUGS.map((slug) => ({
          slug,
          name: slug,
          category: 'tool' as const,
          latestVersion: '1.0.0',
        })),
      )
      .returning({ id: components.id })
    first = rows[0]?.id ?? ''
    second = rows[1]?.id ?? ''
  })

  afterAll(async () => {
    await clear()
    await db.close()
  })

  test('the same person, component and day is one install, even at the same moment', async () => {
    await Promise.all([install(first, ANN, MAY), install(first, ANN, MAY)])
    expect(await installCount(first)).toBe(1)

    await install(first, BOB, MAY)
    await install(first, ANN, new Date('2031-05-21T10:00:00Z'))
    expect(await installCount(first)).toBe(3)

    const hourly = await db.db
      .select()
      .from(componentInstallHourly)
      .where(eq(componentInstallHourly.componentId, first))
    expect(hourly.reduce((sum, row) => sum + row.count, 0)).toBe(3)
  })

  test('counts people once a month, then keeps only the total when the month closes', async () => {
    await install(first, ANN, MAY)
    await install(second, ANN, MAY)
    await install(first, BOB, MAY)
    expect(await getMonthlyInstallers(db, MAY)).toEqual({ thisMonth: 2, lastMonth: null })

    await install(first, ANN, JUNE)
    const left = await db.db.select().from(componentInstallers)
    expect(left.map((row) => row.day)).toEqual(['2031-06-02'])
    expect(await getMonthlyInstallers(db, JUNE)).toEqual({ thisMonth: 1, lastMonth: 2 })
  })
})
