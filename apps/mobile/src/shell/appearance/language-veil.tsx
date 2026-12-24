/**
 * The language switch. An opaque curtain covers the app while a violet and a sky
 * ghost slide into the word, which decodes letter by letter.
 */
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { cubicOut, lerp, quadOut, segment } from '../../effects/timeline'
import type { Locale } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { VEIL } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import { localeDisplayWord, scrambleFrame } from './scramble'

/** The decoded word gets this long to show: changing every string holds back the letters. */
const SETTLE_MS = 60
const SCRAMBLE_MS = 580
const STEP_MS = 36
const HOLD_MS = 980
const EXIT_MS = 460
const EXPO = Easing.bezierFn(0.16, 1, 0.3, 1)
const FONT = 26

function Word({ text, color }: { text: string; color: string }) {
  return (
    <View style={styles.word}>
      {Array.from(text).map((char, index) => (
        <Text
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed letter slots whose text changes
          key={index}
          style={[styles.char, { color }, char === ' ' && styles.space]}
        >
          {char}
        </Text>
      ))}
    </View>
  )
}

function useGhost(time: SharedValue<number>, from: number) {
  return useAnimatedStyle(() => {
    const p = segment(time.value, 40, 740)
    const early = EXPO(Math.min(1, p / 0.42))
    const late = EXPO(segment(p, 0.42, 0.58))
    return {
      opacity: p < 0.42 ? 0.82 * early : 0.82 * (1 - late),
      transform: [{ translateX: p < 0.42 ? lerp(from, from / 3, early) : lerp(from / 3, 0, late) }],
    }
  })
}

export function LanguageVeil({ next, onDone }: { next: Locale; onDone: () => void }) {
  const { resolved } = useTheme()
  const { locale, setLocale } = useLocale()
  const target = localeDisplayWord(next)
  const [text, setText] = useState(() => scrambleFrame(target, 0, 0))
  const time = useSharedValue(0)
  const look = VEIL[resolved]

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per switch
  useEffect(() => {
    time.value = withTiming(HOLD_MS, { duration: HOLD_MS, easing: Easing.linear })
    const started = Date.now()
    const ticker = setInterval(() => {
      const elapsed = Date.now() - started
      setText(scrambleFrame(target, elapsed / SCRAMBLE_MS, Math.floor(elapsed / STEP_MS)))
      if (elapsed >= SCRAMBLE_MS) clearInterval(ticker)
    }, STEP_MS)
    return () => clearInterval(ticker)
  }, [])
  useEffect(() => {
    if (text !== target) return
    const swap = setTimeout(() => setLocale(next), SETTLE_MS)
    return () => clearTimeout(swap)
  }, [text, target, next, setLocale])

  /* the curtain waits until the app shows the new language */
  const swapped = useSharedValue(false)
  useEffect(() => {
    if (locale !== next) return
    const frame = requestAnimationFrame(() => {
      swapped.value = true
    })
    return () => cancelAnimationFrame(frame)
  }, [locale, next, swapped])
  useAnimatedReaction(
    () => swapped.value && time.value >= HOLD_MS,
    (open, before) => {
      if (!open || before) return
      const exit = { duration: EXIT_MS, easing: Easing.linear }
      time.value = withTiming(HOLD_MS + EXIT_MS, exit, () => scheduleOnRN(onDone))
    },
  )

  const curtain = useAnimatedStyle(() => ({
    opacity:
      cubicOut(segment(time.value, 0, 260)) *
      (1 - cubicOut(segment(time.value, HOLD_MS + 70, 380))),
  }))
  const prism = useAnimatedStyle(() => {
    const p = cubicOut(segment(time.value, HOLD_MS, 320))
    return { opacity: 1 - p, transform: [{ translateY: -10 * p }, { scale: lerp(1, 0.97, p) }] }
  })
  const main = useAnimatedStyle(() => {
    const p = EXPO(segment(time.value, 60, 620))
    return { opacity: p, transform: [{ scale: lerp(1.045, 1, p) }] }
  })
  const left = useGhost(time, -18)
  const right = useGhost(time, 18)
  const sub = useAnimatedStyle(() => {
    const p = quadOut(segment(time.value, 220, 420))
    return {
      opacity: 0.9 * p * (1 - quadOut(segment(time.value, HOLD_MS, 220))),
      transform: [{ translateY: 6 * (1 - p) }],
    }
  })
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.veil]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: look.base, experimental_backgroundImage: look.glow },
          curtain,
        ]}
      />
      <Animated.View style={prism}>
        <Animated.View style={[styles.ghost, left]}>
          <Word text={text} color={look.left} />
        </Animated.View>
        <Animated.View style={[styles.ghost, right]}>
          <Word text={text} color={look.right} />
        </Animated.View>
        <Animated.View style={main}>
          <Word text={text} color={look.ink} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={sub}>
        <Text style={[styles.sub, { color: look.accent }]}>LUVA UI · {next.toUpperCase()}</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  veil: { zIndex: 210, elevation: 210, alignItems: 'center', justifyContent: 'center', gap: 14 },
  ghost: { ...StyleSheet.absoluteFill },
  word: { flexDirection: 'row' },
  char: { width: FONT * 0.86, textAlign: 'center', fontSize: FONT, lineHeight: 32 },
  space: { width: FONT * 0.44 },
  sub: {
    fontFamily: MONO,
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 3.08,
    paddingLeft: 3.08,
  },
})
