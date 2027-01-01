/** The catalog's filter sheet: kind, plan and tag. */
import {
  CATEGORY_ORDER,
  type CatalogFilterState,
  type CategoryCounts,
  type TagEntry,
  TIER_ORDER,
} from '../../../data/catalog/catalog-view'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { ChoiceGroup } from '../../../ui/sheet/choice-group'
import { FilterSheet } from '../../../ui/sheet/filter-sheet'

const ANY_TAG = ''

export function CatalogFilters({
  filter,
  counts,
  tags,
  total,
  onChange,
  onReset,
  onClose,
}: {
  filter: CatalogFilterState
  counts: CategoryCounts
  tags: readonly TagEntry[]
  total: number
  onChange: (patch: Partial<CatalogFilterState>) => void
  onReset?: () => void
  onClose: () => void
}) {
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const current = filter.tag?.trim().toLowerCase() ?? ANY_TAG
  const listed = tags.map(({ tag }) => tag)
  const shown = current && !listed.includes(current) ? [current, ...listed] : listed
  return (
    <FilterSheet copy={m} done={m.showResults(total)} onReset={onReset} onClose={onClose}>
      <ChoiceGroup
        label={m.filterLabel}
        value={filter.category}
        options={CATEGORY_ORDER.map((id) => ({
          id,
          label: `${id === 'all' ? m.all : m.categories[id]} ${counts[id]}`,
        }))}
        onChange={(category) => onChange({ category })}
      />
      <ChoiceGroup
        label={m.tierLabel}
        value={filter.tier}
        options={TIER_ORDER.map((id) => ({ id, label: m.tiers[id] }))}
        onChange={(tier) => onChange({ tier })}
      />
      <ChoiceGroup
        label={m.tagLabel}
        value={current}
        options={[
          { id: ANY_TAG, label: m.allTags },
          ...shown.map((tag) => ({ id: tag, label: `#${tag}` })),
        ]}
        onChange={(tag) => onChange({ tag: tag || null })}
      />
    </FilterSheet>
  )
}
