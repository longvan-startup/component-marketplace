/** Pictures on posts, replies and chat messages (issue #439): saving, tying, reading, removing. */
import { randomUUID } from 'node:crypto'
import { type DatabaseHandle, schema } from '@marketplace/db'
import type { CommunityAttachment, CommunityImageType } from '@marketplace/shared'
import { and, asc, eq, inArray, isNull, lt, or, type SQL, sql } from 'drizzle-orm'
import { ApiHttpError } from '../errors'
import type { ImageSize } from '../media/image-size'
import { type MediaStore, mediaUrl } from '../media/media-store'

const { communityAttachments: files, forumReplies } = schema

type Transaction = Parameters<Parameters<DatabaseHandle['db']['transaction']>[0]>[0]
type Parent = 'threadId' | 'replyId' | 'messageId'

const EXTENSIONS: Record<CommunityImageType, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}
const IMAGE_KEY = /^community\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(webp|jpg|png)$/
/* One day only, so that a removed picture also leaves the caches soon. */
export const IMAGE_CACHE_CONTROL = 'public, max-age=86400, immutable'
/** An upload that is never posted is removed after this long. */
const UNUSED_AFTER_MS = 24 * 60 * 60 * 1000

/** The type behind a key made by `save`, or undefined for any other key. */
export function imageTypeOfKey(key: string): CommunityImageType | undefined {
  const extension = IMAGE_KEY.exec(key)?.[1]
  return (Object.keys(EXTENSIONS) as CommunityImageType[]).find(
    (type) => EXTENSIONS[type] === extension,
  )
}

const unused = and(isNull(files.threadId), isNull(files.replyId), isNull(files.messageId))

export type CommunityMedia = ReturnType<typeof createCommunityMedia>

export function createCommunityMedia(store: MediaStore | undefined) {
  const toPublic = (row: typeof files.$inferSelect, from: MediaStore): CommunityAttachment => ({
    id: row.id,
    url: mediaUrl(from, row.storageKey),
    kind: 'image',
    mimeType: row.mimeType,
    width: row.width,
    height: row.height,
  })

  /** Takes the rows out first, so a file that will not delete is never shown again. */
  const remove = async ({ db }: DatabaseHandle, where: SQL | undefined): Promise<void> => {
    const rows = await db.delete(files).where(where).returning({ key: files.storageKey })
    if (!store) return
    const results = await Promise.allSettled(
      rows.map(({ key }) => store.storage.deleteObject(store.bucket, key)),
    )
    if (results.some(({ status }) => status === 'rejected')) {
      console.error('[api] could not delete a community picture (details suppressed)')
    }
  }

  return {
    store,

    async save(
      db: DatabaseHandle,
      to: MediaStore,
      image: { ownerId: string; bytes: Buffer; type: CommunityImageType; size: ImageSize },
      now: Date,
    ): Promise<CommunityAttachment> {
      const { ownerId, bytes, type, size } = image
      const before = new Date(now.getTime() - UNUSED_AFTER_MS)
      await remove(db, and(eq(files.ownerId, ownerId), lt(files.createdAt, before), unused))

      const storageKey = `community/${randomUUID()}.${EXTENSIONS[type]}`
      await to.storage.putObject(to.bucket, storageKey, bytes, {
        contentType: type,
        cacheControl: IMAGE_CACHE_CONTROL,
      })
      const [row] = await db.db
        .insert(files)
        .values({
          ownerId,
          storageKey,
          mimeType: type,
          ...size,
          sizeBytes: bytes.length,
          createdAt: now,
        })
        .returning()
      if (!row) throw new Error('Failed to save a community picture')
      return toPublic(row, to)
    },

    /** Ties uploads to what was just written. Only the uploader can, and only once. */
    async claim(
      tx: Transaction,
      ids: readonly string[] | undefined,
      ownerId: string,
      parent: Parent,
      parentId: string,
    ): Promise<void> {
      if (!ids?.length) return
      const order = sql.join(
        ids.map((id) => sql`${id}::uuid`),
        sql`, `,
      )
      const claimed = await tx
        .update(files)
        .set({ [parent]: parentId, position: sql`array_position(ARRAY[${order}], ${files.id})` })
        .where(and(inArray(files.id, [...ids]), eq(files.ownerId, ownerId), unused))
        .returning({ id: files.id })
      if (claimed.length !== ids.length) {
        throw new ApiHttpError(422, 'ATTACHMENT_NOT_FOUND', 'A picture is missing or already used')
      }
    },

    /** The same items with their pictures, in order. */
    async attach<T extends { id: string }>(
      { db }: DatabaseHandle,
      parent: Parent,
      items: readonly T[],
    ): Promise<(T & { attachments: CommunityAttachment[] })[]> {
      const rows =
        store && items.length > 0
          ? await db
              .select()
              .from(files)
              .where(
                inArray(
                  files[parent],
                  items.map(({ id }) => id),
                ),
              )
              .orderBy(asc(files.position))
          : []
      return items.map((item) => ({
        ...item,
        attachments: store
          ? rows.filter((row) => row[parent] === item.id).map((row) => toPublic(row, store))
          : [],
      }))
    },

    /** A removed post takes the pictures of its replies with it: nothing shows them anymore. */
    removeFromThread: (db: DatabaseHandle, threadId: string) =>
      remove(
        db,
        or(
          eq(files.threadId, threadId),
          inArray(
            files.replyId,
            db.db
              .select({ id: forumReplies.id })
              .from(forumReplies)
              .where(eq(forumReplies.threadId, threadId)),
          ),
        ),
      ),
    removeFrom: (db: DatabaseHandle, parent: 'replyId' | 'messageId', id: string) =>
      remove(db, eq(files[parent], id)),
  }
}
