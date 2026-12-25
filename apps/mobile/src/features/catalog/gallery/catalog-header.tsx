/** Page heading: live result count, removable search chip and the saved switch. */
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { useHeartPop } from './favorite-button'

function SavedSwitch({
  on,
  count,
  onToggle,
}: {
  on: boolean
  count: number
  onToggle: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const heart = useHeartPop()
  const ring = useSharedValue(1)
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.75 * (1 - ring.value),
    transform: [{ scale: 0.65 + 1.2 * ring.value }],
  }))
  const ink = on ? palette.background : palette.foreground
  const lit = on || count > 0
  return (
    <ScalePressable
      scaleTo={0.96}
      onPress={() => {
        onToggle()
        heart.pop(!on)
        if (on) return
        ring.value = 0
        ring.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      style={[
        styles.saved,
        {
          backgroundColor: on ? palette.foreground : palette.surface,
          borderColor: on ? palette.foreground : palette.border,
        },
      ]}
    >
      <View style={styles.heart}>
        <Animated.View style={[styles.ring, ringStyle]} />
        <Animated.View style={heart.style}>
          <LuvaIcon
            name={lit ? 'heart-filled' : 'heart'}
            color={lit ? ROSE[500] : palette.mutedForeground}
            size={16}
          />
        </Animated.View>
      </View>
      <Text style={[styles.savedText, { color: ink }]}>{catalogCopy[locale].saved}</Text>
      {count > 0 ? (
        <>
          <View
            style={[
              styles.rule,
              { backgroundColor: on ? alpha(palette.background, 0.25) : palette.border },
            ]}
          />
          <Text
            style={[
              styles.savedCount,
              { color: on ? alpha(palette.background, 0.85) : palette.mutedForeground },
            ]}
          >
            {count}
          </Text>
        </>
      ) : null}
    </ScalePressable>
  )
}

export function CatalogHeader({
  total,
  query,
  savedOnly,
  savedCount,
  onToggleSaved,
  onClear,
}: {
  total: number
  query: string
  savedOnly: boolean
  savedCount: number
  onToggleSaved: () => void
  onClear: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const needle = query.trim()
  return (
    <View style={styles.header}>
      <View style={styles.headline}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.title}
        </Text>
        <Text style={[styles.total, { color: alpha(palette.foreground, 0.8) }]}>
          {m.results(total, needle)}
        </Text>
        {needle ? (
          <ScalePressable
            onPress={onClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={m.clearSearch}
            style={[
              styles.query,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text numberOfLines={1} style={[styles.queryText, { color: palette.foreground }]}>
              “{needle}”
            </Text>
            <LuvaIcon name="close" color={palette.foreground} size={20} />
          </ScalePressable>
        ) : null}
      </View>
      <Text style={[styles.lead, { color: palette.mutedForeground }]}>{m.lead}</Text>
      <SavedSwitch on={savedOnly} count={savedCount} onToggle={onToggleSaved} />
    </View>
  )
}

const styles = StyleSheet.create({
  header: { gap: 8, paddingTop: 4 },
  headline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 14,
    rowGap: 14,
  },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.75 },
  total: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  query: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  queryText: { maxWidth: 160, fontSize: 12, lineHeight: 16, fontWeight: '500' },
  lead: { fontSize: 14, lineHeight: 24 },
  saved: {
    alignSelf: 'flex-start',
    marginTop: 4,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  savedText: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  heart: { width: 17, height: 17, alignItems: 'center', justifyContent: 'center' },
  ring: { ...StyleSheet.absoluteFill, borderRadius: 9, borderWidth: 1, borderColor: ROSE[500] },
  rule: { width: 1, height: 14 },
  savedCount: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
})
