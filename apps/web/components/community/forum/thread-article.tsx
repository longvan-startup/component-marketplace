'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/** The post being read: title, who and when, the text, then its actions. */
import { useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import type { ThreadDetail } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { formatShortDate } from '../server/community-motion'
import { groupName } from '../server/group-name'
import { ComponentCard } from './component-card'
import { UpvoteButton } from './upvote-button'

const ACTION =
  'inline-flex min-h-9 cursor-pointer items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function ThreadArticle({
  thread,
  upvoted,
  items,
  onUpvote,
  onOpenGroup,
}: {
  thread: ThreadDetail
  upvoted: boolean
  items: readonly CatalogItem[]
  onUpvote: () => void
  onOpenGroup?: (slug: string) => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const [copied, setCopied] = useState(false)
  const slug = thread.componentSlug

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/community/threads/${thread.id}`,
      )
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <article className="flex flex-col">
      <h1 className="wrap-anywhere text-2xl font-semibold leading-tight tracking-tight text-foreground">
        {thread.title}
      </h1>
      <p className="mt-2 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
        <span className="text-foreground">{thread.author?.name ?? m.deletedAuthor}</span>
        {slug && onOpenGroup ? (
          <button
            type="button"
            onClick={() => onOpenGroup(slug)}
            className="cursor-pointer hover:text-foreground hover:underline"
          >
            {groupName(slug, items)}
          </button>
        ) : slug ? (
          <span>{groupName(slug, items)}</span>
        ) : null}
        <span className="tabular-nums">{formatShortDate(thread.createdAt, locale)}</span>
      </p>

      <p className="mt-5 whitespace-pre-line wrap-anywhere text-base leading-7 text-foreground">
        {thread.body}
      </p>
      {thread.tags.length > 0 ? (
        <p className="mt-4 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          {thread.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </p>
      ) : null}

      {slug ? (
        <div className="mt-5">
          <ComponentCard slug={slug} items={items} />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-5">
        <UpvoteButton count={thread.upvoteCount} upvoted={upvoted} onToggle={onUpvote} />
        <button type="button" onClick={() => void handleShare()} className={ACTION}>
          {copied ? m.hub.linkCopied : m.hub.copyLink}
        </button>
      </div>
    </article>
  )
}
