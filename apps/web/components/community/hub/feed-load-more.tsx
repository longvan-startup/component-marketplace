'use client'

/** End of the feed: scrolling here loads more, and the button does it by hand. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import type { Ref } from 'react'
import { useMessages } from '../../../i18n/client'

export function FeedLoadMore({
  ref,
  loading,
  failed,
  onLoadMore,
}: {
  ref: Ref<HTMLDivElement>
  loading: boolean
  failed: boolean
  onLoadMore: () => void
}) {
  const m = useMessages().community
  return (
    <div
      ref={ref}
      className="flex flex-col items-center gap-3 border-t border-border pt-6 text-sm text-muted-foreground"
    >
      {failed ? <p role="alert">{m.loadError}</p> : null}
      <button
        type="button"
        disabled={loading}
        onClick={onLoadMore}
        className={buttonClasses({ variant: 'ghost', size: 'sm' })}
      >
        {loading ? m.loading : m.loadMore}
      </button>
    </div>
  )
}

/** The first page did not load, so there is no list to show. */
export function FeedLoadFailed({ onRetry }: { onRetry: () => void }) {
  const m = useMessages().community
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-sm text-muted-foreground">
      <p>{m.loadError}</p>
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
