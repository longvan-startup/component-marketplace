'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/**
 * Single seq-ordered chat message row. Renders tombstones cleanly, shows subtle
 * Core/Pro author badges, and turns linked Forum threads or catalog components
 * into clickable internal pills.
 */
import Link from 'next/link'
import type { ChatMessage } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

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

export function ChatMessageRow({
  message,
  compact = false,
}: {
  message: ChatMessage
  compact?: boolean
}) {
  const locale = useLocale()
  const forumM = useMessages().community
  const chatM = useMessages().communityChat
  const authorName = message.author?.name ?? forumM.deletedAuthor

  if (message.isDeleted) {
    return (
      <div className="px-3 py-1.5 pl-14 text-xs italic text-muted-foreground">
        {chatM.deletedMessage}
      </div>
    )
  }

  return (
    <article
      data-chat-seq={message.seq}
      className={`group flex items-start gap-3 rounded-lg px-3 transition-colors hover:bg-muted/45 ${
        compact ? 'py-0.5' : 'mt-3 py-1.5 first:mt-0'
      }`}
    >
      {compact ? (
        <span className="mt-1 w-9 shrink-0 select-none text-right font-mono text-[10px] tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          {formatTime(message.createdAt, locale)}
        </span>
      ) : (
        <div
          aria-hidden="true"
          className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border font-mono text-[11px] font-semibold uppercase ${
            message.author?.badge === 'core'
              ? 'border-primary/40 bg-primary/15 text-primary'
              : 'border-border/80 bg-muted text-foreground'
          }`}
        >
          {initialsOf(authorName)}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {compact ? null : (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-foreground">{authorName}</span>
            {message.author?.badge ? (
              <span className="rounded bg-primary/14 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
                {forumM.badges[message.author.badge]}
              </span>
            ) : null}
            <span className="tabular-nums text-[11px] text-muted-foreground">
              {formatTime(message.createdAt, locale)}
            </span>
          </div>
        )}

        <p className="whitespace-pre-line break-words text-sm leading-6 text-foreground/92">
          {message.body}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1.5">
          {message.linkedThreadId ? (
            <Link
              href={`/community/threads/${message.linkedThreadId}`}
              className="inline-flex items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {chatM.viewThread}
            </Link>
          ) : (
            <Link
              href={`/community/new?${new URLSearchParams({
                ...(message.linkedComponentSlug ? { component: message.linkedComponentSlug } : {}),
                body: message.body.slice(0, 400),
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-md border border-border/75 bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity hover:border-primary/45 hover:text-primary focus-visible:opacity-100 group-hover:opacity-100"
            >
              {forumM.hub.promoteMessage}
            </Link>
          )}
          {message.linkedComponentSlug ? (
            <Link
              href={`/components?open=${encodeURIComponent(message.linkedComponentSlug)}`}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary"
            >
              {chatM.viewComponent}: {message.linkedComponentSlug}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}
