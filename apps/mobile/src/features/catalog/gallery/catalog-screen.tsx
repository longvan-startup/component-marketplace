/** The catalog page: heading, filter docks, tags, cards and the load-more veil. */
import type { CatalogComponent } from '@marketplace/shared'
import { useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import {
  BATCH_STEP,
  CATEGORY_ORDER,
  type CatalogFilterState,
  collectTags,
  DEFAULT_CATALOG_FILTER,
  deriveCatalogView,
  initialLimit,
  slideDirection,
  TIER_ORDER,
} from '../../../data/catalog/catalog-view'
import { InViewSection, ScrollProvider } from '../../../effects/in-view'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { useTabScroll } from '../../../shell/nav/use-tab-scroll'
import { Footer } from '../../../ui/footer/footer'
import type { OriginRect } from '../bench/use-bench-motion'
import { CatalogCard } from './catalog-card'
import { CatalogHeader } from './catalog-header'
import { CatalogNotice } from './catalog-notice'
import { CatalogSkeleton } from './catalog-skeleton'
import { FilterDock } from './filter-dock'
import { RevealVeil } from './reveal-veil'
import { TagBar } from './tag-bar'

interface CatalogScreenProps {
  scrollY: SharedValue<number>
  topInset: number
  items: readonly CatalogComponent[]
  savedSlugs: readonly string[]
  status: 'loading' | 'ready' | 'error'
  filter: CatalogFilterState
  onChangeFilter: (next: CatalogFilterState) => void
  onToggleSave: (slug: string) => void
  onRetry: () => void
  onOpen: (item: CatalogComponent, origin: OriginRect) => void
}

export function CatalogScreen(props: CatalogScreenProps) {
  const { scrollY, items, savedSlugs, status, filter, onChangeFilter } = props
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const direction = useRef<1 | -1>(1)
  const [extra, setExtra] = useState(0)
  const scroll = useTabScroll(scrollY)

  const tags = useMemo(() => collectTags(items), [items])
  const { visible, counts } = useMemo(
    () => deriveCatalogView(items, filter, savedSlugs),
    [items, filter, savedSlugs],
  )
  const base = initialLimit(visible, filter)
  const shown = visible.slice(0, base + extra)
  const hidden = visible.slice(base + extra)
  const teaser = hidden[0]
  const filterKey = `${filter.category}|${filter.tag}|${filter.tier}|${filter.savedOnly}|${filter.q.trim()}`

  const change = (patch: Partial<CatalogFilterState>, side: 1 | -1) => {
    direction.current = side
    setExtra(0)
    onChangeFilter({ ...filter, ...patch })
  }
  const selectTag = (tag: string | null) => change({ tag }, tag ? 1 : -1)
  const filtered = filter.tier !== 'all' || filter.category !== 'all' || filter.tag !== null
  const emptyText = filter.savedOnly ? m.emptySaved : filtered ? m.emptyFiltered : m.empty

  return (
    <ScrollProvider value={scrollY}>
      <Animated.ScrollView
        {...scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: props.topInset + 32 }]}
      >
        {status === 'loading' ? (
          <CatalogSkeleton label={m.loading} />
        ) : (
          <>
            <CatalogHeader
              total={visible.length}
              query={filter.q}
              savedOnly={filter.savedOnly}
              savedCount={savedSlugs.length}
              onToggleSaved={() => change({ savedOnly: !filter.savedOnly }, direction.current)}
              onClear={() => change({ q: '' }, direction.current)}
            />
            <View style={styles.docks}>
              <FilterDock
                label={m.filterLabel}
                tone="primary"
                active={filter.category}
                options={CATEGORY_ORDER.map((id) => ({
                  id,
                  label: id === 'all' ? m.all : m.categories[id],
                  count: counts[id],
                }))}
                onChange={(category) =>
                  change({ category }, slideDirection(CATEGORY_ORDER, filter.category, category))
                }
              />
              <FilterDock
                label={m.tierLabel}
                tone="foreground"
                active={filter.tier}
                options={TIER_ORDER.map((id) => ({ id, label: m.tiers[id] }))}
                onChange={(tier) => change({ tier }, slideDirection(TIER_ORDER, filter.tier, tier))}
              />
            </View>
            <TagBar tags={tags} active={filter.tag} onSelect={selectTag} />
          </>
        )}

        {status === 'error' ? (
          <CatalogNotice message={m.unavailable} action={m.retry} onAction={props.onRetry} />
        ) : visible.length === 0 ? (
          <CatalogNotice
            message={emptyText}
            action={m.resetFilters}
            onAction={() => change(DEFAULT_CATALOG_FILTER, -1)}
          />
        ) : null}

        {status === 'ready'
          ? shown.map((item, index) => (
              <InViewSection key={item.id} style={index > 0 ? styles.next : undefined}>
                <CatalogCard
                  item={item}
                  index={index}
                  filterKey={filterKey}
                  direction={direction.current}
                  animate={index < base}
                  saved={savedSlugs.includes(item.slug)}
                  activeTag={filter.tag}
                  onToggleSave={props.onToggleSave}
                  onSelectTag={selectTag}
                  onOpen={props.onOpen}
                />
              </InViewSection>
            ))
          : null}
        {status === 'ready' && teaser ? (
          <RevealVeil
            teaser={teaser}
            remaining={hidden.length}
            total={visible.length}
            proOnly={hidden.every((item) => item.accessTier === 'pro')}
            onLoadMore={() => setExtra((n) => n + BATCH_STEP)}
            onShowAll={() => setExtra(visible.length)}
          />
        ) : null}
        <View style={styles.footer}>
          <Footer />
        </View>
      </Animated.ScrollView>
    </ScrollProvider>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 28 },
  /* cards sit 24 apart, the blocks above them 28 */
  next: { marginTop: -4 },
  docks: { gap: 12 },
  footer: { marginHorizontal: -16, marginTop: 4 },
})
