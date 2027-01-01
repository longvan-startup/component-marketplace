/** The feed's filter sheet: topic and order. */
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { ChoiceGroup } from '../../../ui/sheet/choice-group'
import { FilterSheet } from '../../../ui/sheet/filter-sheet'
import type { Hub } from '../state/use-hub'

const SORTS = ['active', 'newest', 'top'] as const
const TOPICS = ['all', 'help', 'showcase', 'ideas', 'feedback'] as const

export function FeedFilters({ hub }: { hub: Hub }) {
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const { change, query } = hub.feed
  const { category, sort } = query
  const news = category === 'announcements'
  const changed = sort !== 'active' || (category !== 'all' && !news)
  return (
    <FilterSheet
      copy={m}
      done={m.showPosts}
      onReset={
        changed ? () => change({ sort: 'active', category: news ? category : 'all' }) : undefined
      }
      onClose={() => hub.setSheet(null)}
    >
      {news ? null : (
        <ChoiceGroup
          label={m.topicLabel}
          value={category}
          options={TOPICS.map((id) => ({
            id,
            label: id === 'all' ? m.allCategories : m.categories[id],
          }))}
          onChange={(next) => change({ category: next })}
        />
      )}
      <ChoiceGroup
        label={m.sortLabel}
        value={sort}
        options={SORTS.map((id) => ({ id, label: m.sorts[id] }))}
        onChange={(next) => change({ sort: next })}
      />
    </FilterSheet>
  )
}
