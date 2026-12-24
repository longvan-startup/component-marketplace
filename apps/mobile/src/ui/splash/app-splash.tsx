/**
 * Launch screen, the web's Blueprint Diagonal: a square grid opens from the
 * centre, the three blocks are traced then filled, the name decodes, and the
 * cover splits along the 45 degree diagonal. A tap skips it.
 */
import { Canvas, Group, matchFont, Path, rect, Skia } from '@shopify/react-native-skia'
import { useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

import { lerp, quadOut, quartOut, segment } from '../../effects/timeline'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { alpha, BRAND_SHADES } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { MONO } from '../typography/fonts'
import { Block, Glyph, gridPath, WORD } from './splash-marks'
import { SplashStatus } from './splash-status'

const LENGTH_S = 2.08
/** the finished mark waits here while the app behind it is still loading */
const HOLD_S = 1.4
const MARK_DONE_S = 1.2
const MARK = 48
const FONT = 36
function linear(seconds: number) {
  'worklet'
  return { duration: seconds * 1000, easing: Easing.linear }
}

function quintInOut(p: number): number {
  'worklet'
  return p < 0.5 ? 16 * p ** 5 : 1 - (2 - 2 * p) ** 5 / 2
}

/** `onIdle` fires once the mark is finished; the cover opens only when `ready`. */
export function AppSplash({
  ready,
  onIdle,
  onDone,
}: {
  ready: boolean
  onIdle: () => void
  onDone: () => void
}) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const reduced = useReducedMotion()
  const { width, height } = useSafeAreaFrame()
  const t = useSharedValue(0)
  const shades = BRAND_SHADES[resolved]
  const [font] = useState(() => {
    const mono = matchFont({ fontFamily: MONO, fontSize: FONT, fontWeight: '800' })
    mono.setEmbolden(true)
    return mono
  })

  const appReady = useSharedValue(ready)
  useEffect(() => {
    appReady.value = ready
    if (ready && reduced) onDone()
  }, [appReady, ready, reduced, onDone])

  /* two frames after layout the canvas has drawn, so no part of the intro is lost */
  const begin = () => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (reduced) onIdle()
        else t.value = withDelay(100, withTiming(HOLD_S, linear(HOLD_S)))
      }),
    )
  }
  /* building the app holds back canvas frames, so it waits for the mark */
  useAnimatedReaction(
    () => t.value >= MARK_DONE_S,
    (done, before) => {
      if (done && !before) scheduleOnRN(onIdle)
    },
  )
  useAnimatedReaction(
    () => appReady.value && t.value >= HOLD_S,
    (open, before) => {
      if (!open || before) return
      const rest = LENGTH_S - HOLD_S
      t.value = withTiming(LENGTH_S, linear(rest), (done) => {
        if (done) scheduleOnRN(onDone)
      })
    },
  )

  const advance = font.measureText('M').width + FONT * 0.06
  const left = (width - (MARK + 16 + advance * WORD.length)) / 2
  const top = height / 2 - 44
  const grid = useMemo(() => gridPath(width, height), [width, height])
  const [halfA, halfB] = useMemo(() => {
    const a = Skia.PathBuilder.Make()
    a.moveTo(0, 0)
      .lineTo(width * 1.006, 0)
      .lineTo(0, height * 1.006)
      .close()
    const b = Skia.PathBuilder.Make()
    b.moveTo(width, 0).lineTo(width, height).lineTo(0, height).close()
    return [a.build(), b.build()]
  }, [width, height])

  const away = useDerivedValue(() => 1.02 * quintInOut(segment(t.value, 1.54, 0.54)))
  const moveA = useDerivedValue(() => [
    { translateX: -width * away.value },
    { translateY: -height * away.value },
  ])
  const moveB = useDerivedValue(() => [
    { translateX: width * away.value },
    { translateY: height * away.value },
  ])
  const leaving = useDerivedValue(() => segment(t.value, 1.44, 0.24) ** 2)
  const clip = useDerivedValue(() => {
    const p = quartOut(segment(t.value, 0, 0.68))
    return rect((width / 2) * (1 - p), (height / 2) * (1 - p), width * p, height * p)
  })
  const gridOpacity = useDerivedValue(
    () => lerp(0.4, 1, quartOut(segment(t.value, 0, 0.68))) * (1 - leaving.value),
  )
  const centre = useDerivedValue(() => [{ scale: lerp(1, 0.94, leaving.value) }])
  const centreOpacity = useDerivedValue(() => 1 - leaving.value)
  const wordIn = useDerivedValue(() => quadOut(segment(t.value, 0.2, 0.24)))
  const wordMove = useDerivedValue(() => [{ translateY: 8 * (1 - wordIn.value) }])
  /* hides the app until the canvas has drawn, and steps aside before it splits */
  const solid = useAnimatedStyle(() => ({ opacity: t.value <= HOLD_S ? 1 : 0 }))
  const m = layoutCopy[locale]

  return (
    <Pressable
      onLayout={begin}
      onPress={onDone}
      accessibilityLabel={m.splashLabel}
      accessibilityLiveRegion="polite"
      style={[StyleSheet.absoluteFill, styles.cover]}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: palette.background }, solid]}
      />
      <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Group transform={moveA}>
          <Path path={halfA} color={palette.background} />
        </Group>
        <Group transform={moveB}>
          <Path path={halfB} color={palette.background} />
        </Group>
        <Group clip={clip} opacity={gridOpacity}>
          <Path path={grid} style="stroke" strokeWidth={1} color={alpha(palette.primary, 0.24)} />
        </Group>
        <Group origin={{ x: width / 2, y: height / 2 }} transform={centre} opacity={centreOpacity}>
          <Group transform={[{ translateX: left }, { translateY: top }, { scale: MARK / 60 }]}>
            {shades.map((shade, index) => (
              <Block key={shade} index={index} color={shade} stroke={palette.primary} t={t} />
            ))}
          </Group>
          <Group transform={wordMove} opacity={wordIn}>
            {Array.from(WORD, (char, index) => (
              <Glyph
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed letter slots of the name
                key={`${char}-${index}`}
                index={index}
                x={left + MARK + 16 + advance * index}
                y={top + MARK / 2 + FONT * 0.35}
                color={palette.foreground}
                font={font}
                t={t}
              />
            ))}
          </Group>
        </Group>
      </Canvas>
      <SplashStatus top={top + MARK + 16} t={t} leaving={leaving} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  cover: { zIndex: 100, elevation: 100, alignItems: 'center' },
})
