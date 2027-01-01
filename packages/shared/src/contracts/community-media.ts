import { z } from 'zod'

/** What someone can answer a post with. `like` is the plain tap, the rest are picked. */
export const REACTION_KINDS = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'] as const
export const reactionKindSchema = z.enum(REACTION_KINDS)

/** How many people picked each kind; a kind nobody picked is left out. */
export const reactionCountsSchema = z.partialRecord(
  reactionKindSchema,
  z.number().int().nonnegative(),
)

/** `POST /community/media` takes the bytes of one of these as the request body (issue #439). */
export const COMMUNITY_IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png'] as const

export const COMMUNITY_MEDIA_LIMITS = {
  /** per post, reply or chat message */
  maxAttachments: 4,
  /* the host refuses a request over 4.5 MB; clients shrink a photo before sending it */
  maxBytes: 4 * 1024 * 1024,
  maxSide: 10_000,
} as const

const sideSchema = z.int().min(1).max(COMMUNITY_MEDIA_LIMITS.maxSide)

/** A file on a post, reply or chat message. Only images can be uploaded so far. */
export const communityAttachmentSchema = z.object({
  id: z.uuid(),
  url: z.url(),
  kind: z.enum(['image', 'video']),
  mimeType: z.string().min(1).max(40),
  /** keeps the place of the picture while it loads */
  width: sideSchema,
  height: sideSchema,
})

export const communityAttachmentsSchema = z
  .array(communityAttachmentSchema)
  .max(COMMUNITY_MEDIA_LIMITS.maxAttachments)

/** Ids from `POST /community/media`, in the order they are shown. */
export const attachmentIdsSchema = z
  .array(z.uuid())
  .max(COMMUNITY_MEDIA_LIMITS.maxAttachments)
  .refine((ids) => new Set(ids).size === ids.length, 'attachmentIds must be unique')

export const uploadAttachmentResponseSchema = z.object({ attachment: communityAttachmentSchema })

/** Words are optional once there is a picture. */
export function requireWordsOrPicture(
  min: number,
): (data: { body: string; attachmentIds?: string[] }, ctx: z.RefinementCtx) => void {
  return (data, ctx) => {
    if (data.body.length >= min || data.attachmentIds?.length) return
    ctx.addIssue({
      code: 'custom',
      path: ['body'],
      message: `Write at least ${min} characters or attach a picture`,
    })
  }
}

export type ReactionKind = z.infer<typeof reactionKindSchema>
export type ReactionCounts = z.infer<typeof reactionCountsSchema>
export type CommunityImageType = (typeof COMMUNITY_IMAGE_TYPES)[number]
export type CommunityAttachment = z.infer<typeof communityAttachmentSchema>
export type UploadAttachmentResponse = z.infer<typeof uploadAttachmentResponseSchema>
