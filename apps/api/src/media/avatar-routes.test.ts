/** Photo upload against a real Postgres; the files stay in memory. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { AVATAR_MAX_BYTES } from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import express, { type RequestHandler } from 'express'
import { errorHandler } from '../errors'
import { registerAvatarRoutes } from './avatar-routes'
import type { MediaStore } from './media-store'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const WEBP = Buffer.from('RIFF\x00\x00\x00\x00WEBPVP8 photo', 'latin1')

describeIntegration('avatar upload (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  const files = new Map<string, Uint8Array>()
  const store: MediaStore = {
    bucket: 'media',
    publicBaseUrl: 'https://luva.test/media',
    storage: {
      getObject: async (_bucket, key) => files.get(key) ?? null,
      putObject: async (_bucket, key, body) => void files.set(key, body),
      deleteObject: async (_bucket, key) => void files.delete(key),
    },
  }
  const users: string[] = []
  const closers: (() => void)[] = []
  let dbHandle: DatabaseHandle

  /* stands in for the session cookie: the header names the user */
  const guard: RequestHandler = (req, res, next) => {
    const id = req.get('x-test-user')
    if (!id) return void res.status(401).end()
    req.authSession = { user: { id } } as unknown as NonNullable<typeof req.authSession>
    next()
  }
  const serve = (mediaStore: MediaStore | undefined): string => {
    const app = express()
    registerAvatarRoutes(app, {
      authGuard: [guard],
      uploadLimiter: (_req, _res, next) => next(),
      requireDb: () => dbHandle,
      store: mediaStore,
    })
    app.use(errorHandler)
    const server = app.listen(0)
    closers.push(() => server.close())
    return `http://127.0.0.1:${(server.address() as { port: number }).port}`
  }
  const upload = (base: string, user: string | undefined, body: Uint8Array, type = 'image/webp') =>
    fetch(`${base}/me/avatar`, {
      method: 'POST',
      headers: { 'content-type': type, ...(user ? { 'x-test-user': user } : {}) },
      body: body as Uint8Array<ArrayBuffer>,
    })
  const savedImage = async (id: string) =>
    (await dbHandle.db.select().from(schema.users).where(eq(schema.users.id, id)))[0]?.image

  let base: string
  let ann: string
  let ben: string

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: fileURLToPath(new URL('../../../../packages/db', import.meta.url)),
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)
    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    for (const name of ['ann', 'ben']) {
      const email = `${name}-${crypto.randomUUID()}@avatar.test`
      const [row] = await dbHandle.db.insert(schema.users).values({ name, email }).returning()
      if (row) users.push(row.id)
    }
    ;[ann = '', ben = ''] = users
    base = serve(store)
  })

  afterAll(async () => {
    for (const close of closers) close()
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.id, users))
    await dbHandle.close()
  })

  test('a photo is saved, readable by everyone, and replaced without leftovers', async () => {
    const first = (await (await upload(base, ann, WEBP)).json()) as { image: string }
    expect(first.image).toStartWith(`https://luva.test/media/avatars/${ann}/`)
    expect(await savedImage(ann)).toBe(first.image)

    const photo = await fetch(first.image.replace('https://luva.test', base))
    expect(photo.status).toBe(200)
    expect(photo.headers.get('content-type')).toBe('image/webp')
    expect(photo.headers.get('x-content-type-options')).toBe('nosniff')
    expect(Buffer.from(await photo.arrayBuffer())).toEqual(WEBP)

    const second = (await (await upload(base, ann, WEBP)).json()) as { image: string }
    expect(second.image).not.toBe(first.image)
    expect([...files.keys()]).toEqual([second.image.replace('https://luva.test/media/', '')])
  })

  test('removing the photo also deletes the file', async () => {
    await upload(base, ann, WEBP)
    const reply = await fetch(`${base}/me/avatar`, {
      method: 'DELETE',
      headers: { 'x-test-user': ann },
    })
    expect(await reply.json()).toEqual({ image: null })
    expect(await savedImage(ann)).toBeNull()
    expect(files.size).toBe(0)
  })

  test('a user cannot delete the file of someone else', async () => {
    const { image } = (await (await upload(base, ann, WEBP)).json()) as { image: string }
    /* update-user lets anyone point at any https link */
    await dbHandle.db.update(schema.users).set({ image }).where(eq(schema.users.id, ben))
    await fetch(`${base}/me/avatar`, { method: 'DELETE', headers: { 'x-test-user': ben } })
    expect(files.size).toBe(1)
  })

  test('guests, other files and large files are refused', async () => {
    const before = await savedImage(ann)
    expect((await upload(base, undefined, WEBP)).status).toBe(401)
    const svg = new TextEncoder().encode('<svg onload="alert(1)"/>')
    expect((await upload(base, ann, svg)).status).toBe(415)
    expect((await upload(base, ann, svg, 'image/svg+xml')).status).toBe(415)
    expect((await upload(base, ann, new Uint8Array(AVATAR_MAX_BYTES + 1))).status).toBe(413)
    expect(await savedImage(ann)).toBe(before)
    expect((await fetch(`${base}/media/avatars/x/%2e%2e%2fsecret.webp`)).status).toBe(404)
  })

  test('without a store the upload says so and removing still works', async () => {
    const bare = serve(undefined)
    const reply = await upload(bare, ben, WEBP)
    expect(reply.status).toBe(503)
    expect(((await reply.json()) as { code: string }).code).toBe('AVATAR_UPLOAD_UNAVAILABLE')
    const removed = await fetch(`${bare}/me/avatar`, {
      method: 'DELETE',
      headers: { 'x-test-user': ben },
    })
    expect(removed.status).toBe(200)
  })
})
