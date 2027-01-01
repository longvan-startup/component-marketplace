import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { apiErrorSchema } from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { parseApiEnv } from '../env'
import { createServer } from '../index'
import { buildThreadExcerpt, buildThreadSlug, mapPublicAuthor } from './queries'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const AUTH_TEST_SECRET = 'community-forum-integration-secret-32'

describe('community forum helpers', () => {
  test('mapPublicAuthor strips role and email and assigns core badge only to admins', () => {
    expect(mapPublicAuthor(null)).toBeNull()
    expect(
      mapPublicAuthor({
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Member',
        image: null,
        role: 'user',
      }),
    ).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Member',
      image: null,
    })
    expect(
      mapPublicAuthor({
        id: '22222222-2222-4222-8222-222222222222',
        name: 'Admin',
        image: 'https://example.com/a.webp',
        role: 'admin',
      }),
    ).toEqual({
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Admin',
      image: 'https://example.com/a.webp',
      badge: 'core',
    })
  })

  test('buildThreadSlug generates URL-safe slug with unique suffix', () => {
    const a = buildThreadSlug('Làm sao dùng Reduce Motion?')
    const b = buildThreadSlug('Làm sao dùng Reduce Motion?')
    expect(a).toMatch(/^[a-z0-9-]+-[0-9a-f]{8}$/)
    expect(a).not.toBe(b)
  })

  test('buildThreadExcerpt collapses whitespace and caps at 240 chars', () => {
    expect(buildThreadExcerpt('  hello\n\nworld  ')).toBe('hello world')
    const long = buildThreadExcerpt('x'.repeat(300))
    expect(long).toHaveLength(240)
    expect(long.endsWith('...')).toBe(true)
  })
})

describeIntegration(
  'community forum REST endpoints (integration, requires TEST_DATABASE_URL)',
  () => {
    if (!TEST_DB_URL) return

    let dbHandle: DatabaseHandle
    let baseUrl: string
    let userCookie: string
    let userId: string
    let adminCookie: string
    let otherCookie: string
    const createdEmails: string[] = []
    let currentTime = new Date('2026-12-22T04:00:00.000Z')
    let closeServer: () => Promise<void> = async () => {}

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
      const env = parseApiEnv({
        NODE_ENV: 'test',
        DATABASE_URL: TEST_DB_URL,
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
        CORS_ORIGINS: 'https://luva-ui.dev',
      })

      const app = createServer({
        env,
        db: dbHandle,
        now: () => currentTime,
        rateLimit: {
          rules: {
            default: { bucket: 'default', windowMs: 60_000, maxRequests: 500 },
          },
        },
      })
      const server = app.listen()
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        throw new Error('Failed to bind ephemeral port')
      }
      baseUrl = `http://127.0.0.1:${address.port}`
      closeServer = () => new Promise<void>((resolve) => server.close(() => resolve()))

      const user = await registerVerifiedUser(baseUrl, createdEmails)
      userCookie = user.cookie
      userId = user.payload.user.id

      const other = await registerVerifiedUser(baseUrl, createdEmails)
      otherCookie = other.cookie

      const admin = await registerVerifiedUser(baseUrl, createdEmails)
      adminCookie = admin.cookie
      await dbHandle.db
        .update(schema.users)
        .set({ role: 'admin' })
        .where(eq(schema.users.id, admin.payload.user.id))
    })

    afterAll(async () => {
      await closeServer()
      if (createdEmails.length > 0) {
        await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, createdEmails))
      }
      await dbHandle.close()
    })

    test('CORS preflight allows PATCH', async () => {
      const res = await fetch(`${baseUrl}/community/threads/11111111-1111-4111-8111-111111111111`, {
        method: 'OPTIONS',
        headers: {
          origin: 'https://luva-ui.dev',
          'access-control-request-method': 'PATCH',
        },
      })
      expect(res.status).toBe(204)
      expect(res.headers.get('access-control-allow-methods')).toContain('PATCH')
    })

    test('lists seeded categories and enforces modOnly for announcements', async () => {
      const catRes = await fetch(`${baseUrl}/community/categories`)
      expect(catRes.status).toBe(200)
      const { items } = (await catRes.json()) as {
        items: Array<{ slug: string; modOnly?: boolean }>
      }
      expect(items.map((c) => c.slug)).toEqual([
        'help',
        'showcase',
        'ideas',
        'feedback',
        'announcements',
      ])

      // Unauthenticated write -> 401
      expect(
        (
          await fetch(`${baseUrl}/community/threads`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              title: 'Unauth post',
              body: 'Body long enough to validate.',
              categorySlug: 'help',
            }),
          })
        ).status,
      ).toBe(401)

      // Non-admin posting to announcements -> 403
      const forbidden = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({
          title: 'User announcement attempt',
          body: 'Should be rejected for non-admin users.',
          categorySlug: 'announcements',
        }),
      })
      expect(forbidden.status).toBe(403)

      // Mismatched categorySlug <-> threadType -> 422
      const mismatch = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({
          title: 'Mismatched thread type',
          body: 'Category is help but threadType is showcase.',
          categorySlug: 'help',
          threadType: 'showcase',
        }),
      })
      expect(mismatch.status).toBe(422)

      // Admin posting to announcements -> 201
      const okAdmin = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: adminCookie },
        body: JSON.stringify({
          title: 'Release note 1.0',
          body: 'Official announcement from maintainers.',
          categorySlug: 'announcements',
        }),
      })
      expect(okAdmin.status).toBe(201)
    })

    test('thread lifecycle: replies depth<=4, tombstone clears acceptedReplyId, locked 409, reactions, soft-delete 404', async () => {
      currentTime = new Date('2026-12-22T05:00:00.000Z')
      const createRes = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({
          title: 'A'.repeat(160),
          body: 'Question body long enough for validation.',
          categorySlug: 'help',
          tags: ['motion', 'a11y'],
        }),
      })
      expect(createRes.status).toBe(201)
      const { thread } = (await createRes.json()) as {
        thread: { id: string; upvoteCount: number; ideaStatus: string | null }
      }
      expect(thread.upvoteCount).toBe(0)
      expect(thread.ideaStatus).toBeNull()

      // Create a second thread to test cross-thread acceptedReplyId rejection.
      const otherThreadRes = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: otherCookie },
        body: JSON.stringify({
          title: 'Another question thread',
          body: 'Used to verify cross-thread acceptedReplyId check.',
          categorySlug: 'help',
        }),
      })
      const otherThreadId = ((await otherThreadRes.json()) as { thread: { id: string } }).thread.id

      const otherReplyRes = await fetch(`${baseUrl}/community/threads/${otherThreadId}/replies`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: otherCookie },
        body: JSON.stringify({ body: 'Reply on another thread' }),
      })
      const otherReplyId = ((await otherReplyRes.json()) as { reply: { id: string } }).reply.id

      // Cross-thread acceptedReplyId -> 422
      const badAccept = await fetch(`${baseUrl}/community/threads/${thread.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ acceptedReplyId: otherReplyId }),
      })
      expect(badAccept.status).toBe(422)

      // Nest replies from depth 0 to 4, then depth 5 must fail with 422.
      let parentReplyId: string | null = null
      let depth0ReplyId = ''
      for (let depth = 0; depth <= 4; depth += 1) {
        const rRes = await fetch(`${baseUrl}/community/threads/${thread.id}/replies`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie: otherCookie },
          body: JSON.stringify({ parentReplyId, body: `Reply at depth ${depth}` }),
        })
        expect(rRes.status).toBe(201)
        const { reply } = (await rRes.json()) as { reply: { id: string; depth: number } }
        expect(reply.depth).toBe(depth)
        if (depth === 0) depth0ReplyId = reply.id
        parentReplyId = reply.id
      }

      const tooDeep = await fetch(`${baseUrl}/community/threads/${thread.id}/replies`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: otherCookie },
        body: JSON.stringify({ parentReplyId, body: 'Depth 5 must be rejected' }),
      })
      expect(tooDeep.status).toBe(422)
      expect(apiErrorSchema.parse(await tooDeep.json()).code).toBe('MAX_DEPTH_EXCEEDED')

      // Accept depth-0 reply as answer, then delete it -> tombstone & acceptedReplyId cleared atomically.
      const acceptRes = await fetch(`${baseUrl}/community/threads/${thread.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ acceptedReplyId: depth0ReplyId }),
      })
      expect(acceptRes.status).toBe(200)
      expect(
        ((await acceptRes.json()) as { thread: { acceptedReplyId: string | null } }).thread
          .acceptedReplyId,
      ).toBe(depth0ReplyId)

      const delReplyRes = await fetch(
        `${baseUrl}/community/threads/${thread.id}/replies/${depth0ReplyId}`,
        { method: 'DELETE', headers: { cookie: otherCookie } },
      )
      expect(delReplyRes.status).toBe(204)

      const detailAfterDel = (await (
        await fetch(`${baseUrl}/community/threads/${thread.id}`)
      ).json()) as {
        thread: { acceptedReplyId: string | null }
        replies: Array<{ id: string; body: string; isDeleted: boolean }>
      }
      expect(detailAfterDel.thread.acceptedReplyId).toBeNull()
      const tombstone = detailAfterDel.replies.find((r) => r.id === depth0ReplyId)
      expect(tombstone?.isDeleted).toBe(true)
      expect(tombstone?.body).toBe('')

      // Cannot reply to tombstone -> 422
      const replyToTombstone = await fetch(`${baseUrl}/community/threads/${thread.id}/replies`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ parentReplyId: depth0ReplyId, body: 'Should fail' }),
      })
      expect(replyToTombstone.status).toBe(422)

      // Admin locks thread -> replying returns 409 THREAD_LOCKED
      const lockRes = await fetch(`${baseUrl}/community/threads/${thread.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', cookie: adminCookie },
        body: JSON.stringify({ isLocked: true }),
      })
      expect(lockRes.status).toBe(200)
      const lockedReply = await fetch(`${baseUrl}/community/threads/${thread.id}/replies`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ body: 'Cannot reply while locked' }),
      })
      expect(lockedReply.status).toBe(409)
      expect(apiErrorSchema.parse(await lockedReply.json()).code).toBe('THREAD_LOCKED')

      // Idempotent upvote add/remove
      const react1 = (await (
        await fetch(`${baseUrl}/community/threads/${thread.id}/reactions`, {
          method: 'POST',
          headers: { cookie: userCookie },
        })
      ).json()) as { threadId: string; upvoteCount: number; upvoted: boolean }
      const react2 = (await (
        await fetch(`${baseUrl}/community/threads/${thread.id}/reactions`, {
          method: 'POST',
          headers: { cookie: userCookie },
        })
      ).json()) as { threadId: string; upvoteCount: number; upvoted: boolean }
      expect(react1).toMatchObject({ threadId: thread.id, upvoteCount: 1, upvoted: true })
      expect(react2).toMatchObject({ threadId: thread.id, upvoteCount: 1, upvoted: true })

      const liked = async (cookie?: string) =>
        fetch(`${baseUrl}/community/reactions`, { headers: cookie ? { cookie } : {} })
      expect((await liked()).status).toBe(401)
      expect(await (await liked(userCookie)).json()).toEqual({
        threadIds: [thread.id],
        reactions: [{ threadId: thread.id, kind: 'like' }],
      })
      expect(await (await liked(otherCookie)).json()).toEqual({ threadIds: [], reactions: [] })

      const unreact1 = (await (
        await fetch(`${baseUrl}/community/threads/${thread.id}/reactions`, {
          method: 'DELETE',
          headers: { cookie: userCookie },
        })
      ).json()) as { threadId: string; upvoteCount: number; upvoted: boolean }
      expect(unreact1).toMatchObject({ threadId: thread.id, upvoteCount: 0, upvoted: false })

      // Soft-delete thread keeps body in DB and returns 404 on subsequent GET
      const delThread = await fetch(`${baseUrl}/community/threads/${thread.id}`, {
        method: 'DELETE',
        headers: { cookie: userCookie },
      })
      expect(delThread.status).toBe(204)
      expect((await fetch(`${baseUrl}/community/threads/${thread.id}`)).status).toBe(404)
      const [dbRow] = await dbHandle.db
        .select({ body: schema.forumThreads.body, isDeleted: schema.forumThreads.isDeleted })
        .from(schema.forumThreads)
        .where(eq(schema.forumThreads.id, thread.id))
        .limit(1)
      expect(dbRow?.isDeleted).toBe(true)
      expect(dbRow?.body).toBe('Question body long enough for validation.')
      expect(userId).toBeTruthy()
    })

    test('rate-limits thread creation to 5 per 10 minutes per user', async () => {
      currentTime = new Date('2026-12-22T06:00:00.000Z')
      const fresh = await registerVerifiedUser(baseUrl, createdEmails)
      for (let i = 0; i < 5; i += 1) {
        const res = await fetch(`${baseUrl}/community/threads`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie: fresh.cookie },
          body: JSON.stringify({
            title: `Rate limit thread ${i}`,
            body: 'Checking RFC-01 per-user write rate limiting.',
            categorySlug: 'feedback',
          }),
        })
        expect(res.status).toBe(201)
      }
      const sixth = await fetch(`${baseUrl}/community/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: fresh.cookie },
        body: JSON.stringify({
          title: 'Rate limit thread 6',
          body: 'Should be rejected with 429 RATE_LIMITED.',
          categorySlug: 'feedback',
        }),
      })
      expect(sixth.status).toBe(429)
      expect(apiErrorSchema.parse(await sixth.json()).code).toBe('RATE_LIMITED')
    })
  },
)
