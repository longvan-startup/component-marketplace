'use client'

/** End of the feed: scrolling here loads more, and the button does it by hand. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import type { Ref } from 'react'
import { useMessages } from '../../../i18n/client'

export function FeedLoadMore({
  ref,
  loading,
  failed,
  remaining,
  onLoadMore,
}: {
  ref: Ref<HTMLDivElement>
  loading: boolean
  failed: boolean
  remaining: number
  onLoadMore: () => void
}) {
  const m = useMessages().community
  return (
    <div ref={ref} className="flex flex-col items-center gap-2 pt-2">
      {failed ? (
        <p role="alert" className="text-sm text-muted-foreground">
          {m.loadError}
        </p>
      ) : null}
      <button
        type="button"
        disabled={loading}
        onClick={onLoadMore}
        className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-border/80 bg-card px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {loading ? m.loadingMore : m.loadMoreThreads(remaining)}
      </button>
    </div>
  )
}

/** The first page did not load, so there is no list to show. */
export function FeedLoadFailed({ onRetry }: { onRetry: () => void }) {
  const m = useMessages().community
  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-10 text-center">
      <p className="text-sm text-muted-foreground">{m.loadError}</p>
      <button
        type="button"
        onClick={onRetry}
        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
      >
        {m.retryAction}
      </button>
    </div>
  )
}
