import { IconSearch } from '@marketplace/web-kit/ui/icons'
import { Input } from '@marketplace/web-kit/ui/input'
import type { StatusFilter } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { IconGrid, IconTable } from '../admin-icons'
import { Segmented } from '../segmented'

type Counts = Record<StatusFilter, number>
export type CatalogViewMode = 'table' | 'grid'

/* Status filter rail, rectangular search input, and Table / Studio Grid mode
   switcher. */
export function CatalogToolbar({
  status,
  onStatus,
  query,
  onQuery,
  counts,
  view,
  onView,
}: {
  status: StatusFilter
  onStatus: (status: StatusFilter) => void
  query: string
  onQuery: (query: string) => void
  counts: Counts
  view: CatalogViewMode
  onView: (view: CatalogViewMode) => void
}) {
  const t = useMessages().admin.catalog
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring sm:w-64 lg:w-72">
          <IconSearch className="size-4 shrink-0 text-muted-foreground" />
          <Input
            variant="bare"
            type="search"
            aria-label={t.searchLabel}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={t.searchLabel}
            className="text-sm"
          />
        </div>
        <div
          role="radiogroup"
          aria-label={t.viewLabel}
          className="inline-flex h-10 shrink-0 items-center gap-0.5 rounded-md border border-border bg-muted p-0.5"
        >
          {(
            [
              { value: 'table', label: t.viewTable, Icon: IconTable },
              { value: 'grid', label: t.viewGrid, Icon: IconGrid },
            ] as const
          ).map(({ value, label, Icon }) => {
            const active = view === value
            return (
              // biome-ignore lint/a11y/useSemanticElements: compact view mode radio toggle
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={label}
                onClick={() => onView(value)}
                className={`inline-flex h-8.5 items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'border border-border/80 bg-card text-foreground shadow-2xs [[data-theme=dark]_&]:border-foreground/15 [[data-theme=dark]_&]:bg-muted-pressed' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
