/** Why Luva UI: three cards that slide over each other, each with its own looping stage. */
import { type ComponentType, useEffect } from 'react'
import { StyleSheet } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { useSectionView } from '../../effects/in-view'
import { useClock } from '../../effects/use-clock'
import type { TranslationKey } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { CardDeck } from './deck/card-deck'
import type { SceneProps } from './deck/scenes/scene'
import { CurveScene, LicenseScene, ThemeScene } from './deck/scenes/why-scenes'
import { type DeckTone, TallCard } from './deck/tall-card'

interface Pillar {
  num: string
  title: TranslationKey
  body: TranslationKey
  Art: ComponentType<SceneProps>
  tone: DeckTone
}

const PILLARS: readonly Pillar[] = [
  {
    num: '01',
    title: 'why1Title',
    body: 'why1Body',
    Art: LicenseScene,
    tone: 'night',
  },
  {
    num: '02',
    title: 'why2Title',
    body: 'why2Body',
    Art: CurveScene,
    tone: 'violet',
  },
  {
    num: '03',
    title: 'why3Title',
    body: 'why3Body',
    Art: ThemeScene,
    tone: 'lilac',
  },
]
const RISE = 28
/* power3.out */
const RISE_EASE = Easing.out(Easing.poly(4))

function WhyCard({
  pillar,
  index,
  revealed,
  clock,
}: {
  pillar: Pillar
  index: number
  revealed: boolean
  clock: SharedValue<number>
}) {
  const { t } = useLocale()
  const reduced = useReducedMotion()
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
    <Animated.View style={[styles.fill, rise]}>
      <TallCard tone={pillar.tone} index={index} title={t(pillar.title)} text={t(pillar.body)}>
        <pillar.Art clock={clock} />
      </TallCard>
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
        content: <WhyCard pillar={pillar} index={index} revealed={revealed} clock={clock} />,
      }))}
    />
  )
}

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
})
