/** Why Luva UI: three cards that slide over each other, each with its own looping stage. */
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { DotBackdrop } from '../../effects/dot-backdrop'
import { useSectionView } from '../../effects/in-view'
import { useClock } from '../../effects/use-clock'
import type { TranslationKey } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import { CardDeck, narrowZoom } from './deck/card-deck'
import { DeckArt, type DeckDrawing } from './deck/deck-art'
import { WhyCurve } from './why/why-curve'
import { WhyPacket } from './why/why-packet'
import { WhyThemes } from './why/why-themes'

interface Pillar {
  num: string
  title: TranslationKey
  body: TranslationKey
  Stage: DeckDrawing
  /** distance between the rows of drawings in a tall card */
  step: number
  stillAt?: number
}

const PILLARS: readonly Pillar[] = [
  { num: '01', title: 'why1Title', body: 'why1Body', Stage: WhyPacket, step: 80 },
  { num: '02', title: 'why2Title', body: 'why2Body', Stage: WhyCurve, step: 72, stillAt: 1.25 },
  { num: '03', title: 'why3Title', body: 'why3Body', Stage: WhyThemes, step: 84 },
]
const STAGE_HEIGHT = 112
const RISE = 28
/* power3.out */
const RISE_EASE = Easing.out(Easing.poly(4))

function WhyCard({
  pillar,
  index,
  revealed,
  clock,
  zoom,
}: {
  pillar: Pillar
  index: number
  revealed: boolean
  clock: SharedValue<number>
  zoom: number
}) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const reduced = useReducedMotion()
  const [stage, setStage] = useState({ width: 0, height: 0 })
  const big = zoom > 1
  const shown = useSharedValue(reduced ? 1 : 0)

  useEffect(() => {
    if (reduced) return
    shown.value = revealed
      ? withDelay(index * 120, withTiming(1, { duration: 800, easing: RISE_EASE }))
      : 0
  }, [index, reduced, revealed, shown])
  const rise = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: RISE * (1 - shown.value) }],
  }))

  return (
    <Animated.View
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, rise]}
    >
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        onLayout={(event) => setStage(event.nativeEvent.layout)}
        style={[
          styles.stage,
          {
            backgroundColor: alpha(palette.primary, 0.06),
            borderColor: alpha(palette.border, 0.7),
          },
        ]}
      >
        {stage.width > 0 ? (
          <DotBackdrop
            width={stage.width}
            height={stage.height}
            spacing={14}
            radius={1}
            color={alpha(palette.primary, 0.2)}
          />
        ) : null}
        <DeckArt
          Art={pillar.Stage}
          clock={clock}
          zoom={index === 1 ? narrowZoom(zoom) : zoom}
          step={pillar.step}
          stillAt={pillar.stillAt}
        />
        <View
          style={[
            styles.badge,
            { backgroundColor: palette.surface, borderColor: alpha(palette.primary, 0.25) },
          ]}
        >
          <Text style={[styles.badgeText, { color: palette.primary }]}>{pillar.num}</Text>
        </View>
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, big && styles.bigTitle, { color: palette.foreground }]}>
          {t(pillar.title)}
        </Text>
        <Text style={[styles.body, big && styles.bigBody, { color: palette.mutedForeground }]}>
          {t(pillar.body)}
        </Text>
      </View>
    </Animated.View>
  )
}

export function WhySection() {
  const { t } = useLocale()
  const { onScreen, revealed } = useSectionView()
  const clock = useClock(onScreen)

  return (
    <CardDeck
      title={t('whyTitle')}
      gap={40}
      cards={PILLARS.map((pillar, index) => ({
        id: pillar.num,
        content: (zoom) => (
          <WhyCard pillar={pillar} index={index} revealed={revealed} clock={clock} zoom={zoom} />
        ),
      }))}
    />
  )
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderRadius: 16, borderWidth: 1, padding: 16, gap: 16 },
  stage: {
    flexGrow: 1,
    minHeight: STAGE_HEIGHT,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontFamily: MONO, fontSize: 11, lineHeight: 16, fontWeight: '700' },
  copy: { gap: 6, paddingHorizontal: 8, paddingBottom: 4 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  body: { fontSize: 14, lineHeight: 24 },
  bigTitle: { fontSize: 28, lineHeight: 36, letterSpacing: -0.7 },
  bigBody: { fontSize: 16, lineHeight: 28 },
})
