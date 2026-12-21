'use client'

/**
 * Single seq-ordered chat message row. Renders tombstones cleanly, shows subtle
 * Core/Pro author badges, and turns linked Forum threads or catalog components
 * into clickable internal pills.
 */
import Link from 'next/link'
import type { ChatMessage } from '../../../features/community/community-types'
import { useLocale, useMessages } from '../../../i18n/client'

function formatTime(iso: string, locale: 'vi' | 'en'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] ?? 'L') + (parts[parts.length - 1]?.[0] ?? '')
}

export function ChatMessageRow({ message }: { message: ChatMessage }) {
  const locale = useLocale()
  const forumM = useMessages().community
  const chatM = useMessages().communityChat
  const authorName = message.author?.name ?? forumM.deletedAuthor

  if (message.isDeleted) {
    return (
      <div className="px-3 py-2 text-xs italic text-muted-foreground">{chatM.deletedMessage}</div>
    )
  }

  return (
    <article
      data-chat-seq={message.seq}
      className="flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/40"
    >
      <div
        aria-hidden="true"
        className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border/80 bg-muted font-mono text-[11px] font-semibold uppercase text-foreground"
      >
        {initialsOf(authorName)}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-foreground">{authorName}</span>
          {message.author?.badge ? (
            <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] uppercase text-primary">
              {forumM.badges[message.author.badge]}
            </span>
          ) : null}
          <span className="tabular-nums text-muted-foreground">
            {formatTime(message.createdAt, locale)}
          </span>
        </div>

        <p className="whitespace-pre-line text-sm leading-6 text-foreground/90">{message.body}</p>

        {message.linkedThreadId || message.linkedComponentSlug ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {message.linkedThreadId ? (
              <Link
                href={`/community/threads/${message.linkedThreadId}`}
                className="inline-flex items-center gap-1 rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary hover:bg-primary hover:text-primary-foreground"
              >
                {chatM.viewThread}
              </Link>
            ) : null}
            {message.linkedComponentSlug ? (
              <Link
                href={`/components?open=${encodeURIComponent(message.linkedComponentSlug)}`}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-foreground/85 hover:border-primary/40 hover:text-primary"
              >
                {chatM.viewComponent}: {message.linkedComponentSlug}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}
