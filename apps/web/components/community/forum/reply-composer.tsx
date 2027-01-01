'use client'

import { FORUM_LIMITS } from '@marketplace/shared'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Inline reply form at the bottom of a Forum thread detail page. */
import { type FormEvent, useEffect, useRef } from 'react'
import type { ForumReply } from '../../../features/community/community-types'
import type { Pictures } from '../../../features/community/media/use-pictures'
import { useMessages } from '../../../i18n/client'
import { PicturePreviews } from '../media/picture-previews'
import { pastePictures, WritingTools } from '../media/writing-tools'

export function ReplyComposer({
  value,
  pictures,
  replyTarget,
  sending,
  onChange,
  onCancelReply,
  onSubmit,
}: {
  value: string
  pictures: Pictures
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
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {replyTarget ? (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{m.replyingTo(replyTarget.author?.name ?? m.deletedAuthor)}</span>
          <button
            type="button"
            onClick={onCancelReply}
            className="cursor-pointer text-foreground underline underline-offset-4"
          >
            {m.cancel}
          </button>
        </div>
      ) : null}
      <textarea
        ref={fieldRef}
        rows={3}
        maxLength={FORUM_LIMITS.maxReplyBodyLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => pastePictures(e, pictures)}
        placeholder={m.replyPlaceholder}
        aria-label={m.replyPlaceholder}
        className="w-full resize-y rounded-lg border border-border bg-transparent p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <PicturePreviews pictures={pictures} />
      <div className="flex items-center justify-between">
        <WritingTools pictures={pictures} fieldRef={fieldRef} />
        <button
          type="submit"
          disabled={
            sending ||
            pictures.sending ||
            (value.trim().length === 0 && pictures.attachments.length === 0)
          }
          className={`${buttonClasses({ variant: 'primary', size: 'sm' })} disabled:opacity-60`}
        >
          {sending ? m.sending : m.postReply}
        </button>
      </div>
    </form>
  )
}
