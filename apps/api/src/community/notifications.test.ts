import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import {
  markNotificationsReadResponseSchema,
  notificationListResponseSchema,
} from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { parseApiEnv } from '../env'
import { createServer } from '../index'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

describeIntegration('community notifications (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let db: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}
  let currentTime = new Date('2026-12-27T04:00:00.000Z')
  const emails: string[] = []

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: new URL('../../../../packages/db', import.meta.url).pathname,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)

    db = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    const env = parseApiEnv({
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DB_URL,
      BETTER_AUTH_SECRET: 'notifications-integration-secret-32',
      BETTER_AUTH_URL: 'http://127.0.0.1:4000',
    })
    const server = createServer({ env, db, now: () => currentTime }).listen()
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Failed to bind ephemeral port')
    baseUrl = `http://127.0.0.1:${address.port}`
    closeServer = () => new Promise<void>((resolve) => server.close(() => resolve()))
  })

  afterAll(async () => {
    await closeServer()
    if (emails.length > 0) {
      await db.db.delete(schema.users).where(inArray(schema.users.email, emails))
    }
    await db.close()
  })

  const send = (method: string, path: string, cookie = '', body?: unknown) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: { cookie, 'content-type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  const newUser = async () => {
    const { cookie, payload } = await registerVerifiedUser(baseUrl, emails)
    return { cookie, id: payload.user.id }
  }
  const newThread = async (cookie: string) => {
    const res = await send('POST', '/community/threads', cookie, {
      title: 'How do I reduce motion?',
      body: 'Question body long enough for validation.',
      categorySlug: 'help',
    })
    expect(res.status).toBe(201)
    return ((await res.json()) as { thread: { id: string } }).thread.id
  }
  const reply = async (cookie: string, threadId: string) => {
    const res = await send('POST', `/community/threads/${threadId}/replies`, cookie, { body: 'Hi' })
    expect(res.status).toBe(201)
    return ((await res.json()) as { reply: { id: string } }).reply.id
  }
  const accept = async (cookie: string, threadId: string, acceptedReplyId: string | null) => {
    const res = await send('PATCH', `/community/threads/${threadId}`, cookie, { acceptedReplyId })
    expect(res.status).toBe(200)
  }
  const inbox = async (cookie: string, query = '') => {
    const res = await send('GET', `/me/notifications${query}`, cookie)
    expect(res.status).toBe(200)
    return notificationListResponseSchema.parse(await res.json())
  }
  const markRead = async (cookie: string, body: unknown) => {
    const res = await send('POST', '/me/notifications/read', cookie, body)
    expect(res.status).toBe(200)
    return markNotificationsReadResponseSchema.parse(await res.json()).unreadCount
  }

  test('guests get 401 and malformed requests are rejected', async () => {
    expect((await send('GET', '/me/notifications')).status).toBe(401)
    expect((await send('POST', '/me/notifications/read', '', { all: true })).status).toBe(401)

    const { cookie } = await newUser()
    expect((await send('GET', '/me/notifications?page=0', cookie)).status).toBe(400)
    expect((await send('POST', '/me/notifications/read', cookie, {})).status).toBe(422)
  })

  test('a reply notifies the thread author but never the person replying', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    await reply(author.cookie, threadId)
    expect(await inbox(author.cookie)).toMatchObject({ items: [], total: 0, unreadCount: 0 })

    const replyId = await reply(replier.cookie, threadId)
    const { items, unreadCount } = await inbox(author.cookie)
    expect(unreadCount).toBe(1)
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({
      type: 'thread_reply',
      threadId,
      threadTitle: 'How do I reduce motion?',
      replyId,
      actor: { id: replier.id },
      readAt: null,
    })
    expect((await inbox(replier.cookie)).total).toBe(0)
  })

  test('an accepted reply notifies its author once, even when toggled', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    const ownReplyId = await reply(author.cookie, threadId)
    const replyId = await reply(replier.cookie, threadId)

    await accept(author.cookie, threadId, replyId)
    await accept(author.cookie, threadId, null)
    await accept(author.cookie, threadId, replyId)
    const { items } = await inbox(replier.cookie)
    expect(items.map((item) => [item.type, item.replyId])).toEqual([['reply_accepted', replyId]])

    await accept(author.cookie, threadId, ownReplyId)
    expect((await inbox(author.cookie)).items.map((item) => item.type)).toEqual(['thread_reply'])
  })

  test('users can only read and mark their own notifications', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    await accept(author.cookie, threadId, await reply(replier.cookie, threadId))
    const id = (await inbox(author.cookie)).items[0]?.id

    expect((await send('POST', '/me/notifications/read', replier.cookie, { id })).status).toBe(404)
    expect(await markRead(replier.cookie, { all: true })).toBe(0)
    expect((await inbox(author.cookie)).unreadCount).toBe(1)
  })

  test('mark-read is idempotent for one item and for all', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    for (let i = 0; i < 3; i += 1) await reply(replier.cookie, threadId)
    const id = (await inbox(author.cookie)).items[1]?.id
    const readAt = async () =>
      (await inbox(author.cookie)).items.find((item) => item.id === id)?.readAt

    expect(await markRead(author.cookie, { id })).toBe(2)
    const firstReadAt = await readAt()
    expect(firstReadAt).toBe(currentTime.toISOString())

    currentTime = new Date(currentTime.getTime() + 60_000)
    expect(await markRead(author.cookie, { id })).toBe(2)
    expect(await markRead(author.cookie, { all: true })).toBe(0)
    expect(await markRead(author.cookie, { all: true })).toBe(0)
    expect(await readAt()).toBe(firstReadAt)
  })

  test('pages are newest first, stable for equal timestamps, and share unreadCount', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    await reply(replier.cookie, threadId)
    await reply(replier.cookie, threadId)
    currentTime = new Date(currentTime.getTime() + 60_000)
    const newest = await reply(replier.cookie, threadId)

    const first = await inbox(author.cookie, '?pageSize=2')
    const second = await inbox(author.cookie, '?pageSize=2&page=2')
    expect(first).toMatchObject({ page: 1, pageSize: 2, total: 3, unreadCount: 3 })
    expect(second).toMatchObject({ page: 2, pageSize: 2, total: 3, unreadCount: 3 })
    expect(first.items[0]?.replyId).toBe(newest)
    expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(3)
  })

  test('deleted replies and threads leave the list and the unread count', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    const firstReply = await reply(replier.cookie, threadId)
    await reply(replier.cookie, threadId)

    await send('DELETE', `/community/threads/${threadId}/replies/${firstReply}`, replier.cookie)
    expect(await inbox(author.cookie)).toMatchObject({ total: 1, unreadCount: 1 })
    await send('DELETE', `/community/threads/${threadId}`, author.cookie)
    expect(await inbox(author.cookie)).toMatchObject({ items: [], total: 0, unreadCount: 0 })
  })

  test('a notification outlives the account of the person who triggered it', async () => {
    const [author, replier] = [await newUser(), await newUser()]
    const threadId = await newThread(author.cookie)
    await reply(replier.cookie, threadId)
    await db.db.delete(schema.users).where(eq(schema.users.id, replier.id))
    expect((await inbox(author.cookie)).items[0]?.actor).toBeNull()
  })
})
