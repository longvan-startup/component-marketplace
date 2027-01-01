import { expect, test } from 'bun:test'

import { shrunkSize, uploadPicture } from './media'

test('a large picture shrinks and keeps its shape, a small one stays', () => {
  expect(shrunkSize({ width: 4000, height: 3000 })).toEqual({ width: 1920, height: 1440 })
  expect(shrunkSize({ width: 800, height: 600 })).toBeNull()
})

test('a picture goes out as its own bytes', async () => {
  let sent: RequestInit | undefined
  const attachment = {
    id: '60000000-0000-4000-8000-000000000001',
    url: 'https://api.test/media/community/a.webp',
    kind: 'image',
    mimeType: 'image/webp',
    width: 4,
    height: 3,
  }
  const fetchImpl = (async (_url: string, init?: RequestInit) => {
    sent = init
    return Response.json({ attachment }, { status: 201 })
  }) as unknown as typeof fetch
  const bytes = new Uint8Array([1, 2, 3])
  const picture = { uri: 'file://a', bytes, type: 'image/webp', width: 4, height: 3 }
  const answer = await uploadPicture(picture, { baseUrl: 'https://api.test', fetchImpl })
  expect(answer.url).toBe(attachment.url)
  expect(sent?.body).toBe(bytes)
  expect(new Headers(sent?.headers).get('content-type')).toBe('image/webp')
})
