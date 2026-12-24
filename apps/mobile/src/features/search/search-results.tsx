/** Ranked results with the match highlighted, or the reason there are none. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'

import { extractInitials } from '../../data/catalog/catalog-search'
import { componentText } from '../../data/web-copy/demo'
import { catalogCopy } from '../../i18n/catalog/catalog'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { COLOR_FADE } from '../../motion/color-fade'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Badge } from '../../ui/controls/badge'
import { Button } from '../../ui/controls/button'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import { splitMatch } from './highlight'

function Name({ text, query }: { text: string; query: string }) {
  const { palette } = useTheme()
  const parts = splitMatch(text, query)
  return (
    <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
      {parts ? (
        <>
          {parts[0]}
          <Text style={{ backgroundColor: alpha(palette.primary, 0.2) }}>{parts[1]}</Text>
          {parts[2]}
        </>
      ) : (
        text
      )}
    </Text>
  )
}

function Result({
  item,
  query,
  active,
  onPress,
}: {
  item: CatalogComponent
  query: string
  active: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={item.name}>
      {({ pressed }) => {
        const lit = active || pressed
        return (
          <Animated.View
            style={[
              styles.row,
              COLOR_FADE,
              { backgroundColor: alpha(palette.primary, lit ? 0.1 : 0) },
            ]}
          >
            <View
              style={[
                styles.initials,
                {
                  backgroundColor: lit ? palette.primary : palette.muted,
                  borderColor: lit ? alpha(palette.primary, 0.4) : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.initialsText,
                  { color: lit ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {extractInitials(item.name).slice(0, 3).toUpperCase() || 'UI'}
              </Text>
            </View>
            <View style={styles.text}>
              <View style={styles.title}>
                <Name text={item.name} query={query} />
                {item.accessTier ? (
                  <Badge
                    label={item.accessTier === 'pro' ? 'Pro' : 'Free'}
                    tone={item.accessTier === 'pro' ? 'accent' : 'success'}
                  />
                ) : null}
              </View>
              <Text numberOfLines={1} style={[styles.summary, { color: palette.mutedForeground }]}>
                {catalogCopy[locale].categories[item.category]} ·{' '}
                {componentText(item, locale).summary}
              </Text>
            </View>
          </Animated.View>
        )
      }}
    </Pressable>
  )
}

export function SearchResults({
  items,
  query,
  status,
  onRetry,
  onSelect,
  onViewAll,
}: {
  items: readonly CatalogComponent[]
  query: string
  status: 'loading' | 'ready' | 'error'
  onRetry: () => void
  onSelect: (item: CatalogComponent) => void
  onViewAll: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale].search
  const quiet = { color: palette.mutedForeground }

  if (items.length > 0) {
    return (
      <View style={styles.list}>
        {items.map((item, index) => (
          <Result
            key={item.id}
            item={item}
            query={query}
            active={index === 0}
            onPress={() => onSelect(item)}
          />
        ))}
      </View>
    )
  }
  if (status === 'loading') {
    return (
      <View style={styles.empty}>
        <Text style={[styles.message, quiet]}>{m.loading}</Text>
      </View>
    )
  }
  if (status === 'error') {
    return (
      <View style={styles.empty}>
        <Text style={[styles.message, quiet]}>{m.unavailable}</Text>
        <View style={styles.actions}>
          <Button
            label={catalogCopy[locale].retry}
            variant="secondary"
            size="sm"
            onPress={onRetry}
          />
          <Button label={m.viewAll} size="sm" onPress={onViewAll} />
        </View>
      </View>
    )
  }
  return (
    <View style={styles.empty}>
      <Text style={[styles.message, styles.strong, { color: palette.foreground }]}>
        {m.emptyTitle}
      </Text>
      <Text style={[styles.summary, quiet]}>{m.emptyHint}</Text>
      <Button label={m.viewAll} variant="secondary" size="sm" onPress={onViewAll} />
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 4, padding: 8 },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  initials: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  text: { flex: 1, gap: 2 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  summary: { fontSize: 12, lineHeight: 16 },
  empty: { alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 40 },
  message: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  strong: { fontWeight: '500' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
})
