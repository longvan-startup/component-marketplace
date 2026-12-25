import { z } from 'zod'

/** `POST /me/avatar` takes the bytes of one of these as the request body (issue #378). */
export const AVATAR_TYPES = ['image/webp', 'image/jpeg', 'image/png'] as const

/** Largest photo the endpoint takes. Clients send a cropped 512x512 square. */
export const AVATAR_MAX_BYTES = 1536 * 1024

/** The photo after `POST` or `DELETE /me/avatar`; null when there is none. */
export const avatarResponseSchema = z.object({
  image: z.url().nullable(),
})

export type AvatarType = (typeof AVATAR_TYPES)[number]
export type AvatarResponse = z.infer<typeof avatarResponseSchema>
