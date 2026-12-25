import { describe, expect, test } from 'bun:test'
import { makeTestEnv } from '../test-env'
import { sniffImageType } from './image-type'
import { createMediaStore, mediaKey, mediaUrl } from './media-store'

const S3 = {
  STORAGE_MODE: 's3' as const,
  S3_ENDPOINT: 'https://account.r2.example.com',
  S3_REGION: 'auto',
  S3_ACCESS_KEY_ID: 'id',
  S3_SECRET_ACCESS_KEY: 'secret',
  S3_BUCKET_MEDIA: 'media',
  BETTER_AUTH_URL: 'https://luva.test',
}

describe('media store', () => {
  test('links go through the API unless the bucket has a public address', () => {
    expect(createMediaStore(makeTestEnv(S3), '/api')?.publicBaseUrl).toBe(
      'https://luva.test/api/media',
    )
    expect(createMediaStore(makeTestEnv(S3), '/')?.publicBaseUrl).toBe('https://luva.test/media')
    const cdn = { ...S3, MEDIA_PUBLIC_BASE_URL: 'https://cdn.test/' }
    expect(createMediaStore(makeTestEnv(cdn), '/api')?.publicBaseUrl).toBe('https://cdn.test')
  })

  test('a production host without a bucket takes no uploads', () => {
    const production = { NODE_ENV: 'production' as const, BETTER_AUTH_URL: 'https://luva.test' }
    expect(createMediaStore(makeTestEnv(production), '/api')).toBeUndefined()
    expect(
      createMediaStore(makeTestEnv({ ...S3, S3_BUCKET_MEDIA: undefined }), '/api'),
    ).toBeUndefined()
  })

  test('only a link of this store has a key', () => {
    const store = createMediaStore(makeTestEnv(S3), '/api')
    if (!store) throw new Error('no store')
    expect(mediaKey(store, mediaUrl(store, 'avatars/a/b.webp'))).toBe('avatars/a/b.webp')
    expect(mediaKey(store, 'https://lh3.googleusercontent.com/photo')).toBeNull()
    expect(mediaKey(store, null)).toBeNull()
  })
})

describe('image type', () => {
  test('is read from the bytes', () => {
    const bytes = (text: string) => new Uint8Array(Buffer.from(text, 'latin1'))
    expect(sniffImageType(bytes('RIFF\x00\x00\x00\x00WEBPVP8 '))).toBe('image/webp')
    expect(sniffImageType(bytes('\xff\xd8\xff\xe0'))).toBe('image/jpeg')
    expect(sniffImageType(bytes('\x89PNG\r\n\x1a\n'))).toBe('image/png')
    expect(sniffImageType(bytes('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull()
    expect(sniffImageType(new Uint8Array())).toBeNull()
  })
})
