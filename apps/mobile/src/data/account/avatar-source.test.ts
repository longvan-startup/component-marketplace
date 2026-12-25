import { describe, expect, test } from 'bun:test'

import { createDemoAvatarSource, createHttpAvatarSource, uploadUnavailable } from './avatar-source'

function recording(status: number, reply: unknown) {
  const calls: { url: string; init: RequestInit }[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    return new Response(JSON.stringify(reply), { status })
  }) as unknown as typeof fetch
  return { calls, source: createHttpAvatarSource({ baseUrl: 'https://web.test/api', fetchImpl }) }
}

describe('avatar source', () => {
  test('sends the photo as its own bytes and resolves the link', async () => {
    const image = 'https://web.test/api/media/avatars/a/b.webp'
    const { calls, source } = recording(200, { image })
    const photo = new Uint8Array([1, 2, 3])
    expect(await source.upload(photo)).toBe(image)
    expect(calls[0]?.url).toBe('https://web.test/api/me/avatar')
    expect(calls[0]?.init.body).toBe(photo)
    expect(new Headers(calls[0]?.init.headers).get('content-type')).toBe('image/webp')
  })

  test('removes the photo with a DELETE without a body', async () => {
    const { calls, source } = recording(200, { image: null })
    await source.remove()
    expect(calls[0]?.init.method).toBe('DELETE')
    expect(calls[0]?.init.body).toBeUndefined()
  })

  test('tells a missing upload from a failed one', async () => {
    const failure = (status: number, code: string) =>
      recording(status, { code, message: 'x' })
        .source.upload(new Uint8Array())
        .catch((error: unknown) => error)
    expect(uploadUnavailable(await failure(503, 'AVATAR_UPLOAD_UNAVAILABLE'))).toBe(true)
    expect(uploadUnavailable(await failure(404, 'NOT_FOUND'))).toBe(true)
    expect(uploadUnavailable(await failure(500, 'INTERNAL_ERROR'))).toBe(false)
    const demo = await createDemoAvatarSource()
      .upload(new Uint8Array())
      .catch((error: unknown) => error)
    expect(uploadUnavailable(demo)).toBe(true)
  })
})
