import type { CatalogCategory, CatalogSort } from '@marketplace/shared'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'

import type { AccessTierFilter, CatalogFilterState } from '../../data/catalog-filter'
import type { TranslationKey } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'

interface CatalogFiltersBarProps {
  filter: CatalogFilterState
  onChangeFilter: (next: CatalogFilterState) => void
}

const SORT_CYCLE: readonly CatalogSort[] = ['newest', 'name', 'popular']
const CATEGORY_ITEMS: readonly [CatalogCategory | 'all', TranslationKey][] = [
  ['all', 'catAll'],
  ['animation', 'catAnimation'],
  ['react-component', 'catReactComponent'],
  ['tool', 'catTool'],
]
const TIER_ITEMS: readonly [AccessTierFilter, TranslationKey][] = [
  ['all', 'catalogAllTiers'],
  ['free', 'freeTier'],
  ['pro', 'proTier'],
]
const SORT_KEYS: Record<CatalogSort, TranslationKey> = {
  newest: 'sortNewest',
  name: 'sortName',
  popular: 'sortPopular',
}

export function CatalogFiltersBar({ filter, onChangeFilter }: CatalogFiltersBarProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const sortLabel = t(SORT_KEYS[filter.sort])

  const cycleSort = () => {
    const idx = SORT_CYCLE.indexOf(filter.sort)
    onChangeFilter({ ...filter, sort: SORT_CYCLE[(idx + 1) % SORT_CYCLE.length] ?? 'newest' })
  }

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <LuvaIcon name="search" color={palette.mutedForeground} size={18} />
        <TextInput
          value={filter.q}
          onChangeText={(q) => onChangeFilter({ ...filter, q })}
          placeholder={t('catalogSearchPlaceholder')}
          placeholderTextColor={palette.mutedForeground}
          style={[styles.searchInput, { color: palette.foreground }]}
          returnKeyType="search"
        />
        {filter.q.length > 0 ? (
          <Pressable
            onPress={() => onChangeFilter({ ...filter, q: '' })}
            accessibilityRole="button"
            accessibilityLabel={t('clear')}
            style={styles.clearBtn}
          >
            <LuvaIcon name="close" color={palette.mutedForeground} size={14} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {CATEGORY_ITEMS.map(([id, key]) => {
          const active = filter.category === id
          return (
            <ScalePressable
              key={id}
              onPress={() => onChangeFilter({ ...filter, category: id })}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {t(key)}
              </Text>
            </ScalePressable>
          )
        })}
      </ScrollView>

      <View style={styles.secondaryRow}>
        <View style={styles.tierGroup}>
          {TIER_ITEMS.map(([id, key]) => {
            const active = filter.tier === id
            return (
              <Pressable
                key={id}
                onPress={() => onChangeFilter({ ...filter, tier: id })}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.tierBtn,
                  {
                    backgroundColor: active ? palette.primarySoft : 'transparent',
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tierText,
                    { color: active ? palette.primary : palette.mutedForeground },
                  ]}
                >
                  {t(key)}
                </Text>
              </Pressable>
            )
          })}
        </View>

        <ScalePressable
          onPress={cycleSort}
          accessibilityRole="button"
          accessibilityLabel={sortLabel}
          style={[
            styles.sortBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sortText, { color: palette.foreground }]}>{sortLabel}</Text>
        </ScalePressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: SPACING.md },
  searchWrap: {
    minHeight: LAYOUT.minTapTarget + 4,
    borderRadius: RADII.control,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchInput: { flex: 1, fontSize: 14, minHeight: LAYOUT.minTapTarget },
  clearBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  chipsRow: { gap: SPACING.sm, paddingVertical: 2 },
  chip: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, fontWeight: '700' },
  secondaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tierGroup: { flexDirection: 'row', gap: 6 },
  tierBtn: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
  },
  tierText: { fontSize: 12, fontWeight: '600' },
  sortBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
  },
  sortText: { fontSize: 12, fontWeight: '700' },
})
