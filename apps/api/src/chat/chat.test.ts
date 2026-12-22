import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { apiErrorSchema, type RealtimeEvent } from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import WebSocket from 'ws'
import { registerVerifiedUser } from '../auth/test-helpers'
import { parseApiEnv } from '../env'
import { createServer } from '../index'
import { createChatHub } from './hub'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const AUTH_TEST_SECRET = 'community-chat-integration-secret-32'

describe('createChatHub', () => {
  test('tracks subscriptions, onlineCount, broadcast, and cleanup', () => {
    const hub = createChatHub()
    const sent: string[] = []
    const fakeOpenSocket = {
      OPEN: 1,
      readyState: 1,
      send: (payload: string) => sent.push(payload),
      close: () => {},
    } as unknown as WebSocket

    hub.subscribe('chan-1', fakeOpenSocket)
    expect(hub.onlineCount('chan-1')).toBe(1)

    hub.broadcast('chan-1', {
      type: 'message.deleted',
      channelId: '11111111-1111-4111-8111-111111111111',
      messageId: '22222222-2222-4222-8222-222222222222',
      seq: '5',
    })
    expect(sent).toHaveLength(1)
    expect(JSON.parse(sent[0] ?? '{}').seq).toBe('5')

    hub.unsubscribe('chan-1', fakeOpenSocket)
    expect(hub.onlineCount('chan-1')).toBe(0)

    hub.subscribe('chan-2', fakeOpenSocket)
    hub.removeSocket(fakeOpenSocket)
    expect(hub.onlineCount('chan-2')).toBe(0)
  })
})

function waitForEvent(ws: WebSocket, timeoutMs = 4000): Promise<RealtimeEvent> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for WS event')), timeoutMs)
    ws.once('message', (data) => {
      clearTimeout(timer)
      resolve(JSON.parse(data.toString()) as RealtimeEvent)
    })
    ws.once('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })
  })
}

describeIntegration(
  'chat REST and WebSocket endpoints (integration, requires TEST_DATABASE_URL)',
  () => {
    if (!TEST_DB_URL) return

    let dbHandle: DatabaseHandle
    let baseUrl: string
    let wsUrl: string
    let userCookie: string
    let otherCookie: string
    const createdEmails: string[] = []
    let closeAll: () => Promise<void> = async () => {}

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

      const { app, attachChatWebSocket, chatHub } = createServer({
        env,
        db: dbHandle,
        rateLimit: {
          rules: {
            default: { bucket: 'default', windowMs: 60_000, maxRequests: 500 },
          },
        },
      })
      const server = app.listen(0)
      const wss = attachChatWebSocket(server)
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        throw new Error('Failed to bind ephemeral port')
      }
      baseUrl = `http://127.0.0.1:${address.port}`
      wsUrl = `ws://127.0.0.1:${address.port}/ws/chat`
      closeAll = async () => {
        chatHub.closeAll()
        await new Promise<void>((resolve) => wss.close(() => resolve()))
        await new Promise<void>((resolve) => server.close(() => resolve()))
      }

      const user = await registerVerifiedUser(baseUrl, createdEmails)
      userCookie = user.cookie
      const other = await registerVerifiedUser(baseUrl, createdEmails)
      otherCookie = other.cookie
    })

    afterAll(async () => {
      await closeAll()
      if (createdEmails.length > 0) {
        await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, createdEmails))
      }
      await dbHandle.close()
    })

    test('lists seeded channels, sends idempotent messages, updates read state, broadcasts WS, and tombstones deletes', async () => {
      const chRes = await fetch(`${baseUrl}/chat/channels`)
      expect(chRes.status).toBe(200)
      const { items: channels } = (await chRes.json()) as {
        items: Array<{ id: string; slug: string; onlineCount: number }>
      }
      expect(channels.map((c) => c.slug)).toEqual([
        'general',
        'frontend-help',
        'showcase',
        'feedback',
      ])
      const generalId = channels[0]?.id ?? ''

      // Unauthenticated send -> 401
      expect(
        (
          await fetch(`${baseUrl}/chat/channels/${generalId}/messages`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ body: 'unauth' }),
          })
        ).status,
      ).toBe(401)

      // Reject disallowed origin on WS upgrade
      await new Promise<void>((resolve) => {
        const badWs = new WebSocket(wsUrl, { headers: { origin: 'https://evil.example' } })
        badWs.once('unexpected-response', (_req, res) => {
          expect(res.statusCode).toBe(403)
          resolve()
        })
        badWs.once('error', () => resolve())
      })

      // Connect allowed WS client and subscribe
      const ws = new WebSocket(wsUrl, { headers: { origin: 'https://luva-ui.dev' } })
      await new Promise<void>((resolve, reject) => {
        ws.once('open', () => resolve())
        ws.once('error', reject)
      })
      ws.send(JSON.stringify({ type: 'subscribe', channelId: generalId }))
      await new Promise((resolve) => setTimeout(resolve, 40))

      // Send message with clientMessageId and verify live broadcast
      const createdPromise = waitForEvent(ws)
      const send1 = await fetch(`${baseUrl}/chat/channels/${generalId}/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({
          body: 'Hello live chat!',
          clientMessageId: 'retry-key-1',
          linkedComponentSlug: 'stone-skip',
        }),
      })
      expect(send1.status).toBe(201)
      const msg1 = ((await send1.json()) as { message: { id: string; seq: string } }).message
      expect(BigInt(msg1.seq)).toBeGreaterThanOrEqual(1n)

      const liveEvent = await createdPromise
      expect(liveEvent.type).toBe('message.created')

      // Retry with same clientMessageId -> 200 deduplicated (same id & seq)
      const sendRetry = await fetch(`${baseUrl}/chat/channels/${generalId}/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ body: 'Hello live chat!', clientMessageId: 'retry-key-1' }),
      })
      expect(sendRetry.status).toBe(200)
      const retryMsg = ((await sendRetry.json()) as { message: { id: string; seq: string } })
        .message
      expect(retryMsg.id).toBe(msg1.id)
      expect(retryMsg.seq).toBe(msg1.seq)

      // Other user sends second message; read-state tracks unreadCount
      const send2 = await fetch(`${baseUrl}/chat/channels/${generalId}/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: otherCookie },
        body: JSON.stringify({ body: 'Second message' }),
      })
      expect(send2.status).toBe(201)
      const msg2 = ((await send2.json()) as { message: { id: string; seq: string } }).message
      expect(BigInt(msg2.seq)).toBe(BigInt(msg1.seq) + 1n)

      const markRead = await fetch(`${baseUrl}/chat/channels/${generalId}/read`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ lastReadSeq: msg1.seq }),
      })
      expect(markRead.status).toBe(200)
      expect(((await markRead.json()) as { lastReadSeq: string }).lastReadSeq).toBe(msg1.seq)

      const chAuthed = (await (
        await fetch(`${baseUrl}/chat/channels`, { headers: { cookie: userCookie } })
      ).json()) as { items: Array<{ id: string; unreadCount?: number }> }
      expect(chAuthed.items.find((c) => c.id === generalId)?.unreadCount).toBe(1)

      // Resume from msg1.seq replays msg2
      const resumeWs = new WebSocket(wsUrl, { headers: { origin: 'https://luva-ui.dev' } })
      await new Promise<void>((resolve, reject) => {
        resumeWs.once('open', () => resolve())
        resumeWs.once('error', reject)
      })
      const replayedPromise = waitForEvent(resumeWs)
      resumeWs.send(JSON.stringify({ type: 'resume', channelId: generalId, afterSeq: msg1.seq }))
      const replayed = await replayedPromise
      expect(replayed.type).toBe('message.created')
      if (replayed.type === 'message.created') {
        expect(replayed.message.id).toBe(msg2.id)
      }
      resumeWs.close()

      // Non-author delete -> 403
      const badDel = await fetch(`${baseUrl}/chat/messages/${msg1.id}`, {
        method: 'DELETE',
        headers: { cookie: otherCookie },
      })
      expect(badDel.status).toBe(403)
      expect(apiErrorSchema.parse(await badDel.json()).code).toBe('FORBIDDEN')

      // Author delete -> tombstone + message.deleted WS event
      const delEventPromise = waitForEvent(ws)
      const delRes = await fetch(`${baseUrl}/chat/messages/${msg1.id}`, {
        method: 'DELETE',
        headers: { cookie: userCookie },
      })
      expect(delRes.status).toBe(204)
      const delEvent = await delEventPromise
      expect(delEvent).toEqual({
        type: 'message.deleted',
        channelId: generalId,
        messageId: msg1.id,
        seq: msg1.seq,
      })

      const listAfter = (await (
        await fetch(
          `${baseUrl}/chat/channels/${generalId}/messages?afterSeq=${BigInt(msg1.seq) - 1n}`,
        )
      ).json()) as { items: Array<{ id: string; body: string; isDeleted: boolean }> }
      const tomb = listAfter.items.find((m) => m.id === msg1.id)
      expect(tomb?.isDeleted).toBe(true)
      expect(tomb?.body).toBe('')

      ws.close()
    })
  },
)
