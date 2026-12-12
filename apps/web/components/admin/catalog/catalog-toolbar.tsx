import type { StatusFilter } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { Button } from '../../ui/button'
import { IconSearch } from '../../ui/icons'
import { Input } from '../../ui/input'
import { IconPlus } from '../admin-icons'
import { Segmented } from '../segmented'

type Counts = Record<StatusFilter, number>

/* Status filter with counts, a search box and the create button. */
export function CatalogToolbar({
  status,
  onStatus,
  query,
  onQuery,
  counts,
  onCreate,
}: {
  status: StatusFilter
  onStatus: (status: StatusFilter) => void
  query: string
  onQuery: (query: string) => void
  counts: Counts
  onCreate: () => void
}) {
  const t = useMessages().admin.catalog
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <Segmented
        label={t.filterLabel}
        value={status}
        onChange={onStatus}
        options={[
          { value: 'all', label: t.filterAll, count: counts.all },
          { value: 'published', label: t.filterPublished, count: counts.published },
          { value: 'draft', label: t.filterDraft, count: counts.draft },
        ]}
      />
      <div className="flex flex-1 items-center gap-3">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 backdrop-blur-xl transition-shadow focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
          <IconSearch className="size-4 shrink-0 text-muted-foreground" />
          <Input
            variant="bare"
            type="search"
            aria-label={t.searchLabel}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={t.searchLabel}
          />
        </div>
        <Button
          onClick={onCreate}
          className="min-h-11 gap-2 shadow-[0_10px_30px_-12px_var(--color-primary)]"
        >
          <IconPlus className="size-4" />
          <span className="hidden sm:inline">{t.create}</span>
          <span className="sr-only sm:hidden">{t.create}</span>
        </Button>
      </div>
    </div>
  )
}
