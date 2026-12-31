import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { inArray } from 'drizzle-orm'
import { linkedGitHubAccounts } from './access'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const EMAILS = ['control-room-a@test.local', 'control-room-b@test.local']

describeIntegration('linked GitHub accounts (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let db: DatabaseHandle
  const clear = () => db.db.delete(schema.users).where(inArray(schema.users.email, EMAILS))

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: new URL('../../../../packages/db', import.meta.url).pathname,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
    db = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    await clear()
  })

  afterAll(async () => {
    await clear()
    await db.close()
  })

  test('returns only the GitHub accounts of that user', async () => {
    const users = await db.db
      .insert(schema.users)
      .values(EMAILS.map((email) => ({ email, name: 'control-room' })))
      .returning()
    const [first, second] = users
    if (!first || !second) throw new Error('users were not created')
    const account = (userId: string, providerId: string, accountId: string) => ({
      id: crypto.randomUUID(),
      userId,
      providerId,
      accountId,
    })
    await db.db
      .insert(schema.accounts)
      .values([
        account(first.id, 'github', '900000001'),
        account(first.id, 'google', '900000002'),
        account(second.id, 'google', '900000003'),
      ])

    const accountsOf = linkedGitHubAccounts(() => db)
    expect(await accountsOf(first.id)).toEqual(['900000001'])
    expect(await accountsOf(second.id)).toEqual([])
  })
})
