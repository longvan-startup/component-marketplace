/** Search over the catalog: keywords or initials, filtered by category. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BackHandler,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context'

import { searchCatalogItems } from '../../data/catalog/catalog-search'
import { catalogCopy } from '../../i18n/catalog/catalog'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useNav } from '../../shell/nav/nav-context'
import { alpha, BLACK, VIOLET } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../../ui/icons'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import type { OriginRect } from '../catalog/bench/use-bench-motion'
import { SearchCategoryBar, SearchFooterBar } from './search-bars'
import { SearchField } from './search-field'
import { SearchResults } from './search-results'
import { usePanelHeight } from './use-panel-height'
import { pillOffset, useSearchMorph } from './use-search-morph'

interface SearchDialogProps {
  items: readonly CatalogComponent[]
  status: 'loading' | 'ready' | 'error'
  /** the control that opened it; the pill comes from there */
  origin: OriginRect | null
  onRetry: () => void
  onClosed: () => void
}

export function SearchDialog({ items, status, origin, onRetry, onClosed }: SearchDialogProps) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const { width: windowWidth, height: windowHeight } = useSafeAreaFrame()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CatalogCategory | null>(null)
  const keyboard = useKeyboardHeight()
  const input = useRef<React.ComponentRef<typeof TextInput>>(null)
  const after = useRef<(() => void) | null>(null)

  const top = Math.max(insets.top + 8, windowHeight * 0.1)
  const width = Math.min(640, windowWidth - 38)
  const room = Math.min(640, windowHeight * 0.82, windowHeight - top - keyboard - 12)
  const { height, onFilter, onList, onFooter } = usePanelHeight(room)
  const offset = pillOffset(origin, windowWidth / 2, top)
  const leaving = useRef(false)
  /* closed while it was still opening: the keyboard must stay down */
  const focus = useCallback(() => {
    if (!leaving.current) input.current?.focus()
  }, [])
  const closed = useCallback(() => {
    onClosed()
    after.current?.()
  }, [onClosed])
  const morph = useSearchMorph({ width, height }, offset, focus, closed)
  const { close } = morph
  const leave = useCallback(
    (next?: () => void) => {
      if (leaving.current) return
      leaving.current = true
      after.current = next ?? null
      input.current?.blur()
      Keyboard.dismiss()
      close()
    },
    [close],
  )

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      leave()
      return true
    })
    return () => listener.remove()
  }, [leave])

  const found = useMemo(() => {
    const base = category ? items.filter((item) => item.category === category) : items
    return searchCatalogItems([...base], query, catalogCopy[locale].categories)
  }, [items, category, query, locale])

  const viewAll = () =>
    leave(() => nav.openCatalog({ q: query.trim(), category: category ?? 'all' }))
  const select = (item: CatalogComponent) => leave(() => nav.openBench(item))
  const submit = () => {
    const first = found[0]
    if (first) select(first)
    else viewAll()
  }

  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]} accessibilityViewIsModal>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(palette.stage, 0.7) }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => leave()}
          accessibilityRole="button"
          accessibilityLabel={m.closeSearch}
        />
      </View>
      <Animated.View
        style={[
          styles.panel,
          {
            marginTop: top,
            backgroundColor: palette.surface,
            borderColor: alpha(palette.primary, 0.4),
          },
          morph.panel,
        ]}
      >
        <Animated.View pointerEvents="none" style={[styles.pill, morph.icon]}>
          <LuvaIcon name="search" color={palette.primary} size={20} />
        </Animated.View>
        <Animated.View
          style={[
            styles.header,
            { width: width - 2, borderBottomColor: palette.border },
            morph.header,
          ]}
        >
          <SearchField
            input={input}
            value={query}
            onChange={setQuery}
            onSubmit={submit}
            onClose={() => leave()}
          />
        </Animated.View>
        <Animated.View style={[styles.body, { width: width - 2 }, morph.body]}>
          <View onLayout={onFilter}>
            <SearchCategoryBar category={category} count={found.length} onSelect={setCategory} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.body}
            onContentSizeChange={onList}
          >
            <SearchResults
              items={found}
              query={query}
              status={status}
              onRetry={onRetry}
              onSelect={select}
              onViewAll={viewAll}
            />
          </ScrollView>
          <View onLayout={onFooter}>
            <SearchFooterBar query={query} onViewAll={viewAll} />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: { zIndex: 90, elevation: 90, alignItems: 'center' },
  panel: {
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    transformOrigin: '50% 32px',
    boxShadow: `0 24px 64px ${alpha(BLACK, 0.45)}, 0 0 0 1px ${alpha(VIOLET[500], 0.22)}`,
  },
  pill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  body: { flex: 1 },
})
