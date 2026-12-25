/** One block and one letter of the moving logo. */
import { type LayoutChangeEvent, StyleSheet } from 'react-native'
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import { sample } from '../../effects/tracks'
import {
  type BlockTracks,
  type Box,
  type LetterTracks,
  LOGO_CYCLE_S,
  LOGO_START_S,
} from './logo-tracks'

function useLoop(clock: SharedValue<number>) {
  return (t = clock.value) => {
    'worklet'
    return t < LOGO_START_S ? 0 : (t - LOGO_START_S) % LOGO_CYCLE_S
  }
}

export function Block({
  box,
  color,
  tracks,
  clock,
}: {
  box: Box
  color: string
  tracks: BlockTracks | undefined
  clock: SharedValue<number>
}) {
  const loop = useLoop(clock)
  const travel = useAnimatedStyle(() => {
    if (!tracks) return {}
    const t = loop(clock.value)
    return {
      transform: [
        { translateX: sample(tracks.x, t) },
        { translateY: sample(tracks.y, t) },
        { scaleX: sample(tracks.scaleX, t) },
        { scaleY: sample(tracks.scaleY, t) },
      ],
    }
  })
  const roll = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tracks ? sample(tracks.roll, loop(clock.value)) : 0}deg` }],
  }))
  return (
    <Animated.View
      style={[
        styles.block,
        { left: box.x, top: box.y, width: box.width, height: box.height },
        travel,
      ]}
    >
      <Animated.View
        style={[{ flex: 1, borderRadius: box.width * 0.286, backgroundColor: color }, roll]}
      />
    </Animated.View>
  )
}

export function Letter({
  char,
  look,
  shades,
  ink,
  tracks,
  clock,
  onLayout,
}: {
  char: string
  look: { fontSize: number; lineHeight: number; fontFamily: string }
  shades: readonly [string, string, string]
  ink: string
  tracks: LetterTracks | undefined
  clock: SharedValue<number>
  onLayout: (event: LayoutChangeEvent) => void
}) {
  const loop = useLoop(clock)
  const style = useAnimatedStyle(() => {
    if (!tracks) return { color: ink }
    const t = loop(clock.value)
    const shade = shades[Math.round(sample(tracks.color, t))] ?? ink
    return {
      color: interpolateColor(sample(tracks.tint, t), [0, 1], [ink, shade]),
      transform: [
        { translateY: sample(tracks.y, t) },
        { scaleX: sample(tracks.scaleX, t) },
        { scaleY: sample(tracks.scaleY, t) },
      ],
    }
  })
  return (
    <Animated.Text onLayout={onLayout} style={[styles.letter, look, style]}>
      {char}
    </Animated.Text>
  )
}

const styles = StyleSheet.create({
  block: { position: 'absolute', transformOrigin: '50% 100%' },
  letter: { transformOrigin: '50% 100%', includeFontPadding: false },
})
