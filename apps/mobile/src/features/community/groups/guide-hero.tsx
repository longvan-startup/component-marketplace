/** Top of a component group: the component's poster with its name, tier and actions. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { Pressable, StyleSheet, View } from 'react-native'

import { componentText } from '../../../data/web-copy/demo'
import { useClock } from '../../../effects/use-clock'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha, BLACK, VIOLET, WHITE, ZINC } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { ComponentPoster } from '../../catalog/posters/component-poster'

const FADE = [alpha(ZINC[950], 0.15), alpha(ZINC[950], 0.65), ZINC[950]] as const

function Chip({ label, tier = false }: { label: string; tier?: boolean }) {
  return (
    <Text style={[styles.chip, tier ? styles.tier : styles.plain]} numberOfLines={1}>
      {label}
    </Text>
  )
}

export function GuideHero({
  item,
  joined,
  onToggleJoin,
}: {
  item: CatalogComponent
  joined: boolean
  onToggleJoin: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const nav = useNav()
  const clock = useClock(true)
  return (
    <View
      style={[
        styles.hero,
        {
          borderColor: alpha(palette.border, 0.85),
          boxShadow: `0 18px 40px -22px ${alpha(BLACK, 0.65)}`,
        },
      ]}
    >
      <View style={styles.poster}>
        <ComponentPoster item={item} clock={clock} inset="flush" />
        <LinearGradient pointerEvents="none" colors={FADE} style={StyleSheet.absoluteFill} />
      </View>
      <View style={styles.content}>
        <View>
          <View style={styles.row}>
            <Chip label={`c/${item.slug}`} />
            <Chip label={`v${item.latestVersion}`} />
            {item.accessTier ? <Chip tier label={item.accessTier} /> : null}
          </View>
          <Text accessibilityRole="header" style={styles.name}>
            {item.name}
          </Text>
          <Text style={styles.summary}>{componentText(item, locale).summary}</Text>
        </View>
        <View style={styles.row}>
          <Pressable
            onPress={onToggleJoin}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityState={{ selected: joined }}
            style={[
              styles.button,
              joined
                ? styles.joined
                : { backgroundColor: palette.primary, borderColor: palette.primary },
            ]}
          >
            <Text
              style={[styles.buttonText, { color: joined ? WHITE : palette.primaryForeground }]}
            >
              {joined ? m.joinedAction : m.joinAction}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => nav.openComponent(item.slug)}
            hitSlop={6}
            accessibilityRole="button"
            style={[styles.button, styles.studio]}
          >
            <Text style={[styles.buttonText, { color: ZINC[950] }]}>{m.openInStudio}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, backgroundColor: ZINC[950] },
  poster: { ...StyleSheet.absoluteFill },
  content: { minHeight: 192, justifyContent: 'flex-end', gap: 12, padding: 20 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  chip: {
    overflow: 'hidden',
    fontFamily: MONO,
    fontSize: 10.5,
    lineHeight: 15,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  plain: {
    color: ZINC[200],
    borderColor: alpha(WHITE, 0.15),
    backgroundColor: alpha(ZINC[950], 0.8),
  },
  tier: {
    color: WHITE,
    borderColor: 'transparent',
    backgroundColor: alpha(VIOLET[600], 0.95),
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  name: {
    marginTop: 8,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: WHITE,
  },
  summary: { marginTop: 4, fontSize: 14, lineHeight: 24, color: alpha(ZINC[200], 0.9) },
  button: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8 },
  joined: { borderColor: alpha(WHITE, 0.25), backgroundColor: alpha(ZINC[900], 0.9) },
  studio: { borderColor: alpha(WHITE, 0.2), backgroundColor: WHITE },
  buttonText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
})
