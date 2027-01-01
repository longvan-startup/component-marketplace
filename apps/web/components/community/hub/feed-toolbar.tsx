'use client'

/** Search, order and topic of the feed. A group picks its topic in its own tabs. */
import type { ForumCategorySlug, ForumSort } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { SelectMenu } from '../../controls/select-menu'
import { SearchIcon } from './community-icons'
import { TextTabs } from './text-tabs'

const SORTS: readonly ForumSort[] = ['active', 'newest', 'top']
const TOPICS = ['all', 'help', 'showcase', 'ideas', 'feedback'] as const

export function SearchBox({
  value,
  label,
  onChange,
}: {
  value: string
  label: string
  onChange: (next: string) => void
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        className="h-10 w-full rounded-lg border border-border bg-transparent pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  )
}

export function FeedToolbar({
  query,
  sort,
  category,
  showTopics,
  onQuery,
  onSort,
  onCategory,
}: {
  query: string
  sort: ForumSort
  category: ForumCategorySlug | 'all'
  showTopics: boolean
  onQuery: (q: string) => void
  onSort: (s: ForumSort) => void
  onCategory: (c: ForumCategorySlug | 'all') => void
}) {
  const m = useMessages().community
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <SearchBox value={query} label={m.searchPlaceholder} onChange={onQuery} />
        <SelectMenu
          label={m.sortLabel}
          value={sort}
          options={SORTS.map((item) => ({ value: item, label: m.sorts[item] }))}
          align="right"
          onSelect={onSort}
          className="h-10 rounded-lg px-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {showTopics && category !== 'announcements' ? (
        <TextTabs
          label={m.topicLabel}
          items={TOPICS.map((key) => ({
            key,
            label: key === 'all' ? m.allCategories : m.categories[key],
          }))}
          value={category}
          onSelect={onCategory}
        />
      ) : null}
    </div>
  )
}
