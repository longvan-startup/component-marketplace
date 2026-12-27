'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Inline reply form at the bottom of a Forum thread detail page. */
import type { FormEvent } from 'react'
import type { ForumReply } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

export function ReplyComposer({
  value,
  replyTarget,
  onChange,
  onCancelReply,
  onSubmit,
}: {
  value: string
  replyTarget: ForumReply | null
  onChange: (next: string) => void
  onCancelReply: () => void
  onSubmit: (e: FormEvent) => void
}) {
  const m = useMessages().community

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
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={m.replyPlaceholder}
        aria-label={m.replyPlaceholder}
        className="w-full resize-y rounded-xl border border-border/80 bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="flex justify-end">
        <button type="submit" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
          {m.postReply}
        </button>
      </div>
    </form>
  )
}
