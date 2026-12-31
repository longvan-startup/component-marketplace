'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/**
 * Recursive nested reply row (depth 0..4 per RFC-01). Renders tombstones
 * without breaking child chains, highlights accepted Q&A answers, and supports
 * replying directly to any active comment.
 */
import { MAX_REPLY_DEPTH } from '../../../features/community/community-store'
import type { ForumReply } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { formatShortDate } from './thread-row'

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
  const authorName = reply.author?.name ?? m.deletedAuthor

  return (
    <div
      data-reply-id={reply.id}
      className={reply.depth > 0 ? 'mt-3 border-l border-border/80 pl-3.5 sm:pl-5' : 'py-4'}
    >
      <div
        className={`rounded-xl border p-3.5 transition-colors sm:p-4 ${
          accepted
            ? 'border-emerald-500/45 bg-emerald-500/8'
            : reply.isDeleted
              ? 'border-dashed border-border/70 bg-muted/35'
              : 'border-border/75 bg-card/70'
        }`}
      >
        {reply.isDeleted ? (
          <p className="text-xs italic text-muted-foreground">{m.deletedReply}</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">{authorName}</span>
                {reply.author?.badge ? (
                  <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] uppercase text-primary">
                    {m.badges[reply.author.badge]}
                  </span>
                ) : null}
                <span className="tabular-nums text-muted-foreground">
                  {formatShortDate(reply.createdAt, locale)}
                </span>
              </div>
              {accepted ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <svg
                    aria-hidden="true"
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {m.acceptedAnswer}
                </span>
              ) : null}
            </div>

            <p className="whitespace-pre-line wrap-anywhere text-sm leading-6 text-foreground/90">
              {reply.body}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
              {reply.depth < MAX_REPLY_DEPTH && !isLocked ? (
                <button
                  type="button"
                  onClick={() => onReply(reply)}
                  className="cursor-pointer font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  {m.replyAction}
                </button>
              ) : null}
              {canAccept ? (
                <button
                  type="button"
                  data-accept-reply={reply.id}
                  onClick={() => onToggleAccepted(reply.id)}
                  className="cursor-pointer font-medium text-muted-foreground transition-colors hover:text-emerald-600 dark:hover:text-emerald-300"
                >
                  {accepted ? m.unmarkAccepted : m.markAccepted}
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {children.length > 0 ? (
        <div className="flex flex-col">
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
      ) : null}
    </div>
  )
}
