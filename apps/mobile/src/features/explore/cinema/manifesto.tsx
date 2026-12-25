/** Pinned statement: the stage stays put while scrolling lights it letter by letter. */
import { Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'

import { useScrollY, useSectionView } from '../../../effects/in-view'
import { clamp01 } from '../../../effects/timeline'
import { useClock } from '../../../effects/use-clock'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, NIGHT, VIOLET, WHITE } from '../../../theme/scale'
import { resolveInterFamily } from '../../../ui/typography/inter-family'
import { letterMetrics } from '../../../ui/typography/letter-metrics'
import { letterOpacity } from './star-data'
import { Starfield } from './starfield'

const TRACK_RATIO = 2.1
const STILL_HEIGHT = 380
/* power3.out */
const SCRUB_EASE = Easing.out(Easing.poly(4))

interface Token {
  id: string
  letters: { id: string; char: string; index: number }[]
}

function tokenize(line: string, from: number): { words: Token[]; next: number } {
  let index = from
  const words = line.split(' ').map((word, position) => ({
    id: `${position}-${word}`,
    letters: Array.from(word.normalize('NFC')).map((char) => {
      const token = { id: `${index}-${char}`, char, index }
      index += 1
      return token
    }),
  }))
  return { words, next: index }
}

function Letter({
  char,
  index,
  count,
  color,
  size,
  progress,
}: {
  char: string
  index: number
  count: number
  color: string
  size: number
  progress: SharedValue<number>
}) {
  const style = useAnimatedStyle(() => ({ opacity: letterOpacity(progress.value, index, count) }))
  return (
    <Animated.Text
      allowFontScaling={false}
      style={[
        styles.letter,
        {
          color,
          ...letterMetrics(size, -0.025 * size),
          lineHeight: size * 1.5,
          marginVertical: size * -0.16,
        },
        style,
      ]}
    >
      {char}
    </Animated.Text>
  )
}

export function Manifesto() {
  const { t } = useLocale()
  const { width, height } = useSafeAreaFrame()
  const scrollY = useScrollY()
  const { onScreen, top } = useSectionView()
  const reduced = useReducedMotion()
  const clock = useClock(onScreen)

  const stageHeight = reduced ? STILL_HEIGHT : height
  const travel = reduced ? 0 : height * (TRACK_RATIO - 1)
  const progress = useDerivedValue(() =>
    reduced ? 1 : clamp01((scrollY.value - top.value) / travel),
  )
  /* scrub: 0.25, the light trails the finger by a quarter second */
  const lit = useDerivedValue(() =>
    reduced ? 1 : withTiming(progress.value, { duration: 250, easing: SCRUB_EASE }),
  )
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * travel }] }))

  const size = Math.min(60, Math.max(23.2, width * 0.048))
  const first = tokenize(t('manifestoLine1'), 0)
  const second = tokenize(t('manifestoLine2'), first.next)
  const lines = [
    { id: 'l1', words: first.words, color: WHITE },
    { id: 'l2', words: second.words, color: VIOLET[200] },
  ]

  return (
    <View style={[styles.track, { height: stageHeight + travel }]}>
      <Animated.View style={[styles.stage, { height: stageHeight }, reduced ? null : pin]}>
        <Starfield width={width} height={stageHeight} clock={clock} progress={progress} />
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Circle c={vec(width / 2, stageHeight / 2)} r={620 * 0.68}>
            <RadialGradient
              c={vec(width / 2, stageHeight / 2)}
              r={620 * 0.68}
              colors={[alpha(VIOLET[600], 0.16), alpha(VIOLET[600], 0)]}
            />
          </Circle>
        </Canvas>
        <View
          accessible
          accessibilityRole="header"
          accessibilityLabel={`${t('manifestoLine1')} ${t('manifestoLine2')}`}
          style={styles.copy}
        >
          {lines.map((line) => (
            <View key={line.id} style={[styles.line, { columnGap: size * 0.26 }]}>
              {line.words.map((word) => (
                <View key={word.id} style={styles.word}>
                  {word.letters.map((letter) => (
                    <Letter
                      key={letter.id}
                      char={letter.char}
                      index={letter.index}
                      count={second.next}
                      color={line.color}
                      size={size}
                      progress={lit}
                    />
                  ))}
                </View>
              ))}
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  track: { backgroundColor: NIGHT.manifesto },
  stage: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  copy: { alignItems: 'center' },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  word: { flexDirection: 'row' },
  letter: { fontFamily: resolveInterFamily('700', false) ?? undefined, includeFontPadding: false },
})
