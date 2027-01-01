'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/** One chat message. Messages sent in a row by the same person share one name line. */
import Link from 'next/link'
import type { ChatMessage } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { PictureGrid } from '../media/picture-grid'
import { groupName } from '../server/group-name'

function formatTime(iso: string, locale: 'vi' | 'en'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function ChatMessageRow({
  message,
  compact = false,
  inGroup = false,
  onTurnIntoPost,
}: {
  message: ChatMessage
  compact?: boolean
  /** Inside a group every message is about that component, so its link is left out. */
  inGroup?: boolean
  onTurnIntoPost: (body: string) => void
}) {
  const locale = useLocale()
  const forumM = useMessages().community
  const chatM = useMessages().communityChat
  const time = formatTime(message.createdAt, locale)
  const { linkedComponentSlug: slug, linkedThreadId } = message
  const linkedGroup = inGroup ? null : slug

  if (message.isDeleted) {
    return <p className="mt-5 text-sm italic text-muted-foreground">{chatM.deletedMessage}</p>
  }

  return (
    <article
      data-chat-seq={message.seq}
      className={`group relative ${compact ? 'mt-1' : 'mt-5 first:mt-0'}`}
    >
      {compact ? null : (
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold text-foreground">
            {message.author?.name ?? forumM.deletedAuthor}
          </span>
          {message.author?.badge ? (
            <span className="text-xs font-medium text-primary">
              {forumM.badges[message.author.badge]}
            </span>
          ) : null}
          <span className="text-xs tabular-nums text-muted-foreground">{time}</span>
        </p>
      )}
      {message.body ? (
        <p
          title={compact ? time : undefined}
          className="whitespace-pre-line wrap-anywhere text-sm leading-6 text-foreground"
        >
          {message.body}
        </p>
      ) : null}
      <PictureGrid attachments={message.attachments} className="mt-1 max-w-sm" />
      {linkedGroup || linkedThreadId ? (
        <p className="flex flex-wrap gap-x-4 text-xs leading-6 text-primary">
          {linkedThreadId ? (
            <Link href={`/community/threads/${linkedThreadId}`} className="hover:underline">
              {chatM.viewThread}
            </Link>
          ) : null}
          {linkedGroup ? (
            <Link
              href={`/components?open=${encodeURIComponent(linkedGroup)}`}
              className="hover:underline"
            >
              {groupName(linkedGroup)}
            </Link>
          ) : null}
        </p>
      ) : null}
      {linkedThreadId || !message.body ? null : (
        <button
          type="button"
          onClick={() => onTurnIntoPost(message.body.slice(0, 400))}
          className="absolute cursor-pointer right-0 top-0 bg-background pl-3 text-xs leading-6 text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
        >
          {forumM.hub.turnIntoPost}
        </button>
      )}
    </article>
  )
}
