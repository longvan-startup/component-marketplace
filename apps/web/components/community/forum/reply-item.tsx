'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/**
 * A reply and the replies under it (depth 0..4 per RFC-01). A removed reply keeps
 * its place so the ones under it stay readable.
 */
import { MAX_REPLY_DEPTH } from '../../../features/community/community-store'
import type { ForumReply } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { PictureGrid } from '../media/picture-grid'
import { formatShortDate } from '../server/community-motion'

const ACTION =
  'min-h-8 cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function ReplyItem({
  reply,
  allReplies,
  canAccept,
  isLocked,
  acceptedReplyId,
  onReply,
  onToggleAccepted,
}: {
  reply: ForumReply
  allReplies: readonly ForumReply[]
  /** Only the asker or an admin may choose the answer. */
  canAccept: boolean
  isLocked: boolean
  acceptedReplyId?: string | null
  onReply: (reply: ForumReply) => void
  onToggleAccepted: (replyId: string) => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const children = allReplies.filter((r) => r.parentReplyId === reply.id)
  const accepted = acceptedReplyId === reply.id

  return (
    <div
      data-reply-id={reply.id}
      className={reply.depth > 0 ? 'mt-4 border-l border-border pl-4' : 'py-5'}
    >
      {reply.isDeleted ? (
        <p className="text-sm italic text-muted-foreground">{m.deletedReply}</p>
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold text-foreground">
              {reply.author?.name ?? m.deletedAuthor}
            </span>
            {reply.author?.badge ? (
              <span className="text-xs font-medium text-primary">
                {m.badges[reply.author.badge]}
              </span>
            ) : null}
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatShortDate(reply.createdAt, locale)}
            </span>
            {accepted ? (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {m.acceptedAnswer}
              </span>
            ) : null}
          </p>
          {reply.body ? (
            <p className="mt-1 whitespace-pre-line wrap-anywhere text-sm leading-6 text-foreground">
              {reply.body}
            </p>
          ) : null}
          <PictureGrid attachments={reply.attachments} className="mt-2 max-w-sm" />
          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            {reply.depth < MAX_REPLY_DEPTH && !isLocked ? (
              <button type="button" onClick={() => onReply(reply)} className={ACTION}>
                {m.replyAction}
              </button>
            ) : null}
            {canAccept ? (
              <button
                type="button"
                data-accept-reply={reply.id}
                onClick={() => onToggleAccepted(reply.id)}
                className={ACTION}
              >
                {accepted ? m.unmarkAccepted : m.markAccepted}
              </button>
            ) : null}
          </div>
        </>
      )}

      {children.map((child) => (
        <ReplyItem
          key={child.id}
          reply={child}
          allReplies={allReplies}
          canAccept={canAccept}
          isLocked={isLocked}
          acceptedReplyId={acceptedReplyId}
          onReply={onReply}
          onToggleAccepted={onToggleAccepted}
        />
      ))}
    </div>
  )
}
