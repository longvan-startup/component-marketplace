/** The profile photo: `/me/avatar` takes the cropped photo as bytes and gives back its link. */
import { avatarResponseSchema } from '@marketplace/shared'

import { ApiClientError, type ApiOptions, apiMutate } from '../http/api-client'

/* a slow phone connection needs longer than a JSON call */
const UPLOAD_TIMEOUT_MS = 30_000

export interface AvatarSource {
  /** Takes a WebP image and resolves its https link. */
  upload(photo: Uint8Array): Promise<string>
  remove(): Promise<void>
}

export function createHttpAvatarSource(options: ApiOptions): AvatarSource {
  return {
    upload: async (photo) => {
      const reply = await apiMutate('/me/avatar', photo, {
        ...options,
        type: 'image/webp',
        timeoutMs: UPLOAD_TIMEOUT_MS,
      })
      const { image } = avatarResponseSchema.parse(reply)
      if (!image) throw new ApiClientError('/me/avatar', 502, 'Photo upload was not confirmed')
      return image
    },
    remove: async () => {
      const reply = await apiMutate('/me/avatar', undefined, { ...options, method: 'DELETE' })
      avatarResponseSchema.parse(reply)
    },
  }
}

/** Without an API there is nowhere to keep a photo. */
export function createDemoAvatarSource(): AvatarSource {
  return {
    upload: async () => {
      throw new ApiClientError('/me/avatar', 503, 'Not available', 'AVATAR_UPLOAD_UNAVAILABLE')
    },
    remove: async () => undefined,
  }
}

/** True when the API has no upload, or none yet, so trying again does not help. */
export function uploadUnavailable(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    (error.code === 'AVATAR_UPLOAD_UNAVAILABLE' || error.status === 404)
  )
}
