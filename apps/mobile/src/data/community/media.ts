/** Sends one picture. It belongs to nothing until its id goes out with a post. */
import {
  COMMUNITY_MEDIA_LIMITS,
  type CommunityAttachment,
  uploadAttachmentResponseSchema,
} from '@marketplace/shared'

import { type ApiOptions, apiMutate } from '../http/api-client'

export const MAX_PICTURES = COMMUNITY_MEDIA_LIMITS.maxAttachments
/** Enough for a large screen; a phone photo is four times this. */
const SENT_SIDE = 1920

export interface ReadyPicture {
  uri: string
  bytes: Uint8Array
  type: string
  width: number
  height: number
}

/** The size to shrink to, or null when the picture is small enough already. */
export function shrunkSize(size: { width: number; height: number }, side = SENT_SIDE) {
  const scale = side / Math.max(size.width, size.height)
  if (scale >= 1) return null
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  }
}

export async function uploadPicture(
  picture: ReadyPicture,
  options: ApiOptions,
): Promise<CommunityAttachment> {
  const raw = await apiMutate('/community/media', picture.bytes, {
    ...options,
    type: picture.type,
    timeoutMs: 60_000,
  })
  return uploadAttachmentResponseSchema.parse(raw).attachment
}
