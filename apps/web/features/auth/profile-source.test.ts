import { describe, expect, test } from 'bun:test'
import { AuthRequestError } from './auth-source'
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

  test('removing the photo sends image null', async () => {
    const { calls, fetchImpl } = recordingFetch(200, { status: true })
    await createHttpProfileSource({ ...deps, fetchImpl }).removeAvatar()
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({ image: null })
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

  test('uploading a photo says it is not available yet, in both modes', async () => {
    const photo = new Blob(['x'], { type: 'image/webp' })
    expect(createMockProfileSource().canUploadAvatar).toBe(false)
    await expect(createMockProfileSource().uploadAvatar(photo)).rejects.toBeInstanceOf(
      AvatarUploadUnavailableError,
    )
    await expect(createHttpProfileSource(deps).uploadAvatar(photo)).rejects.toBeInstanceOf(
      AvatarUploadUnavailableError,
    )
  })
})
