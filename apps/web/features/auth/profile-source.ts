/**
 * Profile data layer: renaming the signed-in user and changing their photo.
 * Lives beside `auth-source.ts` and shares its base URL, error type and
 * `API_MODE` split.
 *
 * A photo goes to `/me/avatar` as bytes. Where nothing can store it (mock mode, or an
 * API without a bucket) `uploadAvatar` rejects with `AvatarUploadUnavailableError`.
 */
import {
  avatarResponseSchema,
  updateUserRequestSchema,
  updateUserResponseSchema,
} from '@marketplace/shared'
import { ApiClientError, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import {
  type ApiMode,
  AuthRequestError,
  type HttpDeps,
  resolveAuthBaseUrl,
} from '@marketplace/web-kit/session/auth-source'

/* a slow phone connection needs longer than a JSON call */
const UPLOAD_TIMEOUT_MS = 30_000

export interface ProfileSource {
  /** False when it is known up front that no photo can be stored. */
  readonly canUploadAvatar: boolean
  updateName(name: string): Promise<void>
  removeAvatar(): Promise<void>
  /** Stores a cropped photo and resolves its https URL. */
  uploadAvatar(photo: Blob): Promise<string>
}

export class AvatarUploadUnavailableError extends Error {
  constructor() {
    super('Avatar upload is not available yet')
    this.name = 'AvatarUploadUnavailableError'
  }
}

export function createMockProfileSource(): ProfileSource {
  return {
    canUploadAvatar: false,
    updateName: async (name) => {
      updateUserRequestSchema.parse({ name })
    },
    removeAvatar: async () => {},
    uploadAvatar: async () => {
      throw new AvatarUploadUnavailableError()
    },
  }
}

export function createHttpProfileSource(deps: HttpDeps = {}): ProfileSource {
  const base = resolveAuthBaseUrl(deps)
  const authDeps = { ...deps, publicApiUrl: base, internalApiUrl: base }
  const updateUser = async (input: unknown) => {
    const body = updateUserRequestSchema.parse(input)
    try {
      const payload = await apiMutateJson<unknown>('/api/auth/update-user', body, authDeps)
      if (!updateUserResponseSchema.parse(payload).status) {
        throw new AuthRequestError(502, 'Profile update was not confirmed')
      }
    } catch (error) {
      throw error instanceof ApiClientError
        ? new AuthRequestError(error.status, error.message, error.code)
        : error
    }
  }
  return {
    canUploadAvatar: true,
    updateName: (name) => updateUser({ name }),
    removeAvatar: async () => {
      const options = { ...deps, method: 'DELETE' as const }
      avatarResponseSchema.parse(await apiMutateJson<unknown>('/me/avatar', undefined, options))
    },
    uploadAvatar: async (photo) => {
      try {
        const options = { ...deps, timeoutMs: UPLOAD_TIMEOUT_MS }
        const payload = await apiMutateJson<unknown>('/me/avatar', photo, options)
        const { image } = avatarResponseSchema.parse(payload)
        if (!image) throw new AuthRequestError(502, 'Photo upload was not confirmed')
        return image
      } catch (error) {
        throw error instanceof ApiClientError && error.code === 'AVATAR_UPLOAD_UNAVAILABLE'
          ? new AvatarUploadUnavailableError()
          : error
      }
    },
  }
}

export function getProfileSource(mode: ApiMode, deps: HttpDeps = {}): ProfileSource {
  return mode === 'live' ? createHttpProfileSource(deps) : createMockProfileSource()
}
