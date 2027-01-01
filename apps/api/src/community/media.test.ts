/** Pictures and reactions against a real Postgres; the files stay in memory. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { COMMUNITY_MEDIA_LIMITS, type CommunityAttachment } from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { parseApiEnv } from '../env'
import { createServer } from '../index'
import { imageTypeOfKey } from './attachments'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const LINK = 'https://luva.test/media/'
const DAY_MS = 86_400_000

function png(width = 1280, height = 720): Buffer {
  const file = Buffer.alloc(33)
  file.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  file.write('IHDR', 12, 'latin1')
  file.writeUInt32BE(width, 16)
  file.writeUInt32BE(height, 20)
  return file
}

test('only keys made by an upload have a type', () => {
  const id = '11111111-1111-4111-8111-111111111111'
  expect(imageTypeOfKey(`community/${id}.webp`)).toBe('image/webp')
  expect(imageTypeOfKey(`community/${id}.svg`)).toBeUndefined()
  expect(imageTypeOfKey(`community/../avatars/${id}.webp`)).toBeUndefined()
})

describeIntegration('community media (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  const files = new Map<string, Uint8Array>()
  const emails: string[] = []
  const closers: (() => void)[] = []
  let now = new Date('2026-12-22T04:00:00.000Z')
  let dbHandle: DatabaseHandle
  let base: string
  let ann: string
  let ben: string

  const serve = (withStore: boolean): string => {
    const { app } = createServer({
      env: parseApiEnv({
        NODE_ENV: 'test',
        DATABASE_URL: TEST_DB_URL,
        BETTER_AUTH_SECRET: 'community-media-integration-secret-32',
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
      now: () => now,
      mediaStore: withStore
        ? {
            bucket: 'media',
            publicBaseUrl: LINK.slice(0, -1),
            storage: {
              getObject: async (_bucket, key) => files.get(key) ?? null,
              putObject: async (_bucket, key, body) => void files.set(key, body),
              deleteObject: async (_bucket, key) => void files.delete(key),
            },
          }
        : undefined,
    })
    const server = app.listen(0)
    closers.push(() => server.close())
    return `http://127.0.0.1:${(server.address() as { port: number }).port}`
  }

  const call = async (method: string, path: string, cookie?: string, body?: unknown, at = base) => {
    const res = await fetch(`${at}${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    /* biome-ignore lint/suspicious/noExplicitAny: each answer is checked field by field below */
    return { status: res.status, json: (res.status === 204 ? null : await res.json()) as any }
  }
  const upload = (cookie: string | undefined, body: Buffer, at = base) =>
    fetch(`${at}/community/media`, {
      method: 'POST',
      headers: { 'content-type': 'image/png', ...(cookie ? { cookie } : {}) },
      body: new Uint8Array(body),
    })
  const picture = async (cookie: string, width?: number): Promise<CommunityAttachment> => {
    const res = await upload(cookie, png(width))
    expect(res.status).toBe(201)
    return ((await res.json()) as { attachment: CommunityAttachment }).attachment
  }
  const post = (cookie: string, attachmentIds?: string[], body = '') =>
    call('POST', '/community/threads', cookie, {
      title: 'My page with pictures',
      body,
      categorySlug: 'showcase',
      attachmentIds,
    })
  const stored = (attachment: CommunityAttachment) => files.has(attachment.url.slice(LINK.length))

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: fileURLToPath(new URL('../../../../packages/db', import.meta.url)),
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    base = serve(true)
    ann = (await registerVerifiedUser(base, emails)).cookie
    ben = (await registerVerifiedUser(base, emails)).cookie
  })

  afterAll(async () => {
    for (const close of closers) close()
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, emails))
    await dbHandle.close()
  })

  test('a post keeps its pictures in the chosen order, in the list and on its page', async () => {
    const first = await picture(ann, 800)
    const second = await picture(ann, 900)
    const made = await post(ann, [second.id, first.id])
    expect(made.status).toBe(201)
    expect(made.json.thread.attachments).toEqual([second, first])

    const { id } = made.json.thread
    const detail = await call('GET', `/community/threads/${id}`)
    expect(detail.json.thread.attachments).toEqual([second, first])
    const list = await call('GET', '/community/threads?category=showcase&sort=newest')
    const row = list.json.items.find((item: { id: string }) => item.id === id)
    expect(row.attachments).toEqual([second, first])

    const read = await fetch(`${base}/media/${first.url.slice(LINK.length)}`)
    expect(read.status).toBe(200)
    expect(read.headers.get('content-type')).toBe('image/png')
    expect(read.headers.get('x-content-type-options')).toBe('nosniff')
  })

  test('a picture is posted once, and only by the person who uploaded it', async () => {
    const mine = await picture(ann)
    const stolen = await post(ben, [mine.id])
    expect(stolen.status).toBe(422)
    expect(stolen.json.code).toBe('ATTACHMENT_NOT_FOUND')
    expect((await post(ann, [mine.id])).status).toBe(201)
    expect((await post(ann, [mine.id])).status).toBe(422)
    expect((await post(ann, [mine.id, mine.id])).status).toBe(422)
  })

  test('a refused picture leaves no post behind', async () => {
    const count = async () => (await call('GET', '/community/threads')).json.total
    const before = await count()
    expect((await post(ann, [crypto.randomUUID()])).status).toBe(422)
    expect(await count()).toBe(before)
  })

  test('words are needed only when there is no picture', async () => {
    expect((await post(ann)).status).toBe(422)
    const { json } = await post(ann, [(await picture(ann)).id])
    const replies = `/community/threads/${json.thread.id}/replies`
    expect((await call('POST', replies, ben, { body: '' })).status).toBe(422)
    const shown = await picture(ben)
    const reply = await call('POST', replies, ben, { body: '', attachmentIds: [shown.id] })
    expect(reply.status).toBe(201)
    expect(reply.json.reply.attachments).toEqual([shown])
  })

  test('removing a reply, a message or a post removes the files', async () => {
    const [onPost, onReply, onLostReply, onMessage] = [
      await picture(ann),
      await picture(ben),
      await picture(ben),
      await picture(ann),
    ] as const
    const { json } = await post(ann, [onPost.id])
    const path = `/community/threads/${json.thread.id}`
    const replyWith = (id: string) =>
      call('POST', `${path}/replies`, ben, { body: '', attachmentIds: [id] })
    const gone = await replyWith(onLostReply.id)
    await replyWith(onReply.id)
    await call('DELETE', `${path}/replies/${gone.json.reply.id}`, ben)
    expect([stored(onLostReply), stored(onReply), stored(onPost)]).toEqual([false, true, true])
    await call('DELETE', path, ann)
    expect([stored(onReply), stored(onPost)]).toEqual([false, false])

    const channel = (await call('GET', '/chat/channels')).json.items[0].id
    const messages = `/chat/channels/${channel}/messages`
    const sent = await call('POST', messages, ann, { body: '', attachmentIds: [onMessage.id] })
    expect(sent.status).toBe(201)
    expect(sent.json.message.attachments).toEqual([onMessage])
    const listed = (await call('GET', messages)).json.items.at(-1)
    expect(listed.attachments).toEqual([onMessage])
    await call('DELETE', `/chat/messages/${sent.json.message.id}`, ann)
    expect(stored(onMessage)).toBe(false)
  })

  test('an upload nobody posted goes away with the next one a day later', async () => {
    const forgotten = await picture(ben)
    const kept = await picture(ben)
    await post(ben, [kept.id])
    now = new Date(now.getTime() + DAY_MS + 1)
    await picture(ben)
    expect([stored(forgotten), stored(kept)]).toEqual([false, true])
  })

  test('guests, other files, huge pictures and a host without storage are refused', async () => {
    expect((await upload(undefined, png())).status).toBe(401)
    expect((await upload(ann, Buffer.from('<svg onload=alert(1)>'))).status).toBe(415)
    expect((await upload(ann, png(COMMUNITY_MEDIA_LIMITS.maxSide + 1))).status).toBe(422)
    const heavy = Buffer.concat([png(), Buffer.alloc(COMMUNITY_MEDIA_LIMITS.maxBytes)])
    expect((await upload(ann, heavy)).status).toBe(413)

    const bare = serve(false)
    const refused = await upload(ann, png(), bare)
    expect(refused.status).toBe(503)
    expect(((await refused.json()) as { code: string }).code).toBe('MEDIA_UPLOAD_UNAVAILABLE')
    expect((await call('GET', '/community/threads', undefined, undefined, bare)).status).toBe(200)
  })

  test('everyone has one reaction per post, can change it and take it back', async () => {
    const { json } = await post(ann, undefined, 'A post to react to, long enough.')
    const path = `/community/threads/${json.thread.id}/reactions`
    expect(json.thread.reactionCounts).toEqual({})

    /* an older client sends no body, which is a like */
    const liked = await call('POST', path, ben)
    expect(liked.json).toMatchObject({ upvoteCount: 1, upvoted: true, reaction: 'like' })
    const changed = await call('POST', path, ben, { kind: 'wow' })
    expect(changed.json).toMatchObject({ upvoteCount: 1, reactionCounts: { wow: 1 } })
    await call('POST', path, ann, { kind: 'love' })
    expect((await call('POST', path, ann, { kind: 'boo' })).status).toBe(422)

    const detail = await call('GET', `/community/threads/${json.thread.id}`)
    expect(detail.json.thread).toMatchObject({
      upvoteCount: 2,
      reactionCounts: { love: 1, wow: 1 },
    })
    const mine = (await call('GET', '/community/reactions', ben)).json
    expect(mine.reactions[0]).toEqual({ threadId: json.thread.id, kind: 'wow' })
    expect(mine.threadIds).toContain(json.thread.id)

    const removed = await call('DELETE', path, ben)
    expect(removed.json).toMatchObject({
      upvoteCount: 1,
      upvoted: false,
      reaction: null,
      reactionCounts: { love: 1 },
    })
    expect((await call('DELETE', path, ben)).json.upvoteCount).toBe(1)
  })
})
