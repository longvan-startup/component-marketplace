/** Why card 1: a code packet flies from the source card into the project slot. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { cubicInOut, cubicOut, lerp, quadOut, segment } from '../../../effects/timeline'
import { alpha, VIOLET, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

/* 0.45 in, 0.6 across, pulse at 0.93 for 2x0.22, fade 0.25, then a 0.65 gap */
const ACROSS = 0.45
const PULSE = 0.93
const PULSE_HALF = 0.22
const FADE = PULSE + PULSE_HALF * 2
const CYCLE = FADE + 0.25 + 0.65

export function WhyPacket({ clock, zoom }: { clock: SharedValue<number>; zoom: number }) {
  const { palette } = useTheme()
  const line = alpha(palette.foreground, 0.3)

  const packetStyle = useAnimatedStyle(() => {
    const t = clock.value % CYCLE
    const enter = cubicOut(segment(t, 0, 0.45))
    const across = cubicInOut(segment(t, ACROSS, 0.6))
    const fade = quadOut(segment(t, FADE, 0.25))
    const scale = lerp(lerp(lerp(0.72, 1, enter), 0.86, across), 0.6, fade)
    return {
      opacity: enter * (1 - fade),
      transform: [
        { translateX: lerp(lerp(-46, -12, enter), 46, across) },
        { translateY: lerp(-12 * enter, 0, across) },
        { scale },
      ],
    }
  })
  const pulse = (t: number) => {
    'worklet'
    const up = quadOut(segment(t, PULSE, PULSE_HALF))
    const down = quadOut(1 - segment(t, PULSE + PULSE_HALF, PULSE_HALF))
    return t < PULSE + PULSE_HALF ? up : down
  }
  const slotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: lerp(1, 1.08, pulse(clock.value % CYCLE)) }],
  }))
  const glowStyle = useAnimatedStyle(() => ({ opacity: pulse(clock.value % CYCLE) }))

  return (
    <View style={[styles.row, { transform: [{ scale: zoom }] }]}>
      <View
        style={[styles.source, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={[styles.line, { width: 40, backgroundColor: alpha(palette.primary, 0.8) }]} />
        <View style={[styles.line, { width: 64, backgroundColor: line }]} />
        <View style={[styles.line, { width: 48, backgroundColor: alpha(palette.accent, 0.65) }]} />
        <View
          style={[styles.line, { width: 56, backgroundColor: alpha(palette.foreground, 0.2) }]}
        />
      </View>
      <Animated.View
        style={[
          styles.slot,
          {
            borderColor: alpha(palette.primary, 0.45),
            backgroundColor: alpha(palette.primary, 0.08),
          },
          slotStyle,
        ]}
      >
        <Animated.View
          style={[styles.slotGlow, { borderColor: palette.primary }, glowStyle]}
          pointerEvents="none"
        />
        <View style={[styles.slotDot, { backgroundColor: alpha(palette.primary, 0.75) }]} />
        <View style={[styles.line, { width: 40, backgroundColor: alpha(palette.primary, 0.35) }]} />
      </Animated.View>
      <Animated.View style={[styles.packet, packetStyle]}>
        <LinearGradient
          colors={[VIOLET[400], VIOLET[600], VIOLET[800]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.packetFace}
        >
          <Text style={styles.packetText}>{'</>'}</Text>
        </LinearGradient>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  source: { width: 96, borderRadius: 12, borderWidth: 1, padding: 10, gap: 6 },
  line: { height: 6, borderRadius: 3 },
  slot: {
    width: 80,
    height: 58,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  slotGlow: { ...StyleSheet.absoluteFill, margin: -1, borderRadius: 12, borderWidth: 1 },
  slotDot: { width: 14, height: 14, borderRadius: 4 },
  packet: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
  },
  packetFace: {
    flex: 1,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.45),
    alignItems: 'center',
    justifyContent: 'center',
  },
  packetText: { color: WHITE, fontFamily: MONO, fontSize: 10, fontWeight: '700' },
})
