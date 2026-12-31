'use client'

import { FORUM_LIMITS } from '@marketplace/shared'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Inline reply form at the bottom of a Forum thread detail page. */
import { type FormEvent, useEffect, useRef } from 'react'
import type { ForumReply } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

export function ReplyComposer({
  value,
  replyTarget,
  sending,
  onChange,
  onCancelReply,
  onSubmit,
}: {
  value: string
  replyTarget: ForumReply | null
  sending: boolean
  onChange: (next: string) => void
  onCancelReply: () => void
  onSubmit: (e: FormEvent) => void
}) {
  const m = useMessages().community
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const targetId = replyTarget?.id

  // The form sits above the replies, so bring it into view when one is answered.
  useEffect(() => {
    if (!targetId) return
    fieldRef.current?.focus({ preventScroll: true })
    fieldRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [targetId])

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4"
    >
      {replyTarget ? (
        <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
          <span>{m.replyingTo(replyTarget.author?.name ?? m.deletedAuthor)}</span>
          <button
            type="button"
            onClick={onCancelReply}
            className="cursor-pointer font-medium text-primary hover:underline"
          >
            {m.cancelReply}
          </button>
        </div>
      ) : null}
      <textarea
        ref={fieldRef}
        rows={3}
        maxLength={FORUM_LIMITS.maxReplyBodyLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={m.replyPlaceholder}
        aria-label={m.replyPlaceholder}
        className="w-full resize-y rounded-xl border border-border/80 bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={sending || value.trim().length === 0}
          className={`${buttonClasses({ variant: 'primary', size: 'sm' })} disabled:opacity-60`}
        >
          {sending ? m.sending : m.postReply}
        </button>
      </div>
    </form>
  )
}
