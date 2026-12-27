import { describe, expect, test } from 'bun:test'
import { AuthRequestError } from '@marketplace/web-kit/session/auth-source'
import {
  AvatarUploadUnavailableError,
  createHttpProfileSource,
  createMockProfileSource,
} from './profile-source'

function recordingFetch(status: number, payload: unknown) {
  const calls: { url: string; init: RequestInit }[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'content-type': 'application/json' },
    })
  }) as unknown as typeof fetch
  return { calls, fetchImpl }
}

const deps = { publicApiUrl: 'https://api.test', runtime: 'browser' as const }

describe('profile source', () => {
  test('renaming posts the trimmed name to update-user with the session cookie', async () => {
    const { calls, fetchImpl } = recordingFetch(200, { status: true })
    await createHttpProfileSource({ ...deps, fetchImpl }).updateName('  Văn  ')
    expect(calls[0]?.url).toBe('https://api.test/api/auth/update-user')
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({ name: 'Văn' })
    expect(calls[0]?.init.credentials).toBe('include')
  })

  test('removing the photo deletes it on the server', async () => {
    const { calls, fetchImpl } = recordingFetch(200, { image: null })
    await createHttpProfileSource({ ...deps, fetchImpl }).removeAvatar()
    expect(calls[0]?.url).toBe('https://api.test/me/avatar')
    expect(calls[0]?.init.method).toBe('DELETE')
    expect(calls[0]?.init.credentials).toBe('include')
  })

  test('a photo goes out as its own bytes and resolves its link', async () => {
    const image = 'https://api.test/media/avatars/a/b.webp'
    const { calls, fetchImpl } = recordingFetch(200, { image })
    const photo = new Blob(['x'], { type: 'image/webp' })
    expect(await createHttpProfileSource({ ...deps, fetchImpl }).uploadAvatar(photo)).toBe(image)
    expect(calls[0]?.init.body).toBe(photo)
    expect(new Headers(calls[0]?.init.headers).get('content-type')).toBe('image/webp')
  })

  test('an empty name never reaches the network', async () => {
    const { calls, fetchImpl } = recordingFetch(200, { status: true })
    await expect(
      createHttpProfileSource({ ...deps, fetchImpl }).updateName('   '),
    ).rejects.toThrow()
    expect(calls).toHaveLength(0)
  })

  test('a rejected request becomes an AuthRequestError with its status', async () => {
    const { fetchImpl } = recordingFetch(401, { message: 'Unauthorized' })
    const error = await createHttpProfileSource({ ...deps, fetchImpl })
      .updateName('Văn')
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(AuthRequestError)
    expect((error as AuthRequestError).status).toBe(401)
  })

  test('uploading says so when nothing can store the photo, in both modes', async () => {
    const photo = new Blob(['x'], { type: 'image/webp' })
    expect(createMockProfileSource().canUploadAvatar).toBe(false)
    await expect(createMockProfileSource().uploadAvatar(photo)).rejects.toBeInstanceOf(
      AvatarUploadUnavailableError,
    )
    const { fetchImpl } = recordingFetch(503, { code: 'AVATAR_UPLOAD_UNAVAILABLE' })
    await expect(
      createHttpProfileSource({ ...deps, fetchImpl }).uploadAvatar(photo),
    ).rejects.toBeInstanceOf(AvatarUploadUnavailableError)
  })
})
