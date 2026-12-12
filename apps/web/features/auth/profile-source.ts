/**
 * Profile data layer: renaming the signed-in user and changing their photo.
 * Lives beside `auth-source.ts` and shares its base URL, error type and
 * `API_MODE` split.
 *
 * A new photo needs an upload endpoint that the API does not have yet (#378);
 * until it does, `uploadAvatar` rejects with `AvatarUploadUnavailableError`
 * and `canUploadAvatar` is false, so the UI can say so before the user tries.
 */
import { updateUserRequestSchema, updateUserResponseSchema } from '@marketplace/shared'
import { ApiClientError, apiMutateJson } from '../../lib/api-client'
import { type ApiMode, AuthRequestError, type HttpDeps, resolveAuthBaseUrl } from './auth-source'

export interface ProfileSource {
  /** False while the API cannot take an uploaded photo. */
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
    canUploadAvatar: false,
    updateName: (name) => updateUser({ name }),
    removeAvatar: () => updateUser({ image: null }),
    uploadAvatar: async () => {
      throw new AvatarUploadUnavailableError()
    },
  }
}

export function getProfileSource(mode: ApiMode, deps: HttpDeps = {}): ProfileSource {
  return mode === 'live' ? createHttpProfileSource(deps) : createMockProfileSource()
}
