/** Why card 2: a violet block rides an easing curve while the curve draws itself. */
import {
  BlurMask,
  Canvas,
  Group,
  LinearGradient,
  Path,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { cubicInOut, lerp, quadOut, segment } from '../../../effects/timeline'
import { alpha, VIOLET, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'

const CURVE = 'M 16 60 C 58 60, 66 16, 164 16'
const RIDE = 1.25
const GHOST_DELAY = 0.08
const FADE_AT = RIDE + GHOST_DELAY
const CYCLE = FADE_AT + 0.35 + 0.55
/* room around the 180x76 artwork for the glow */
const PAD = 24

export function WhyCurve({ clock, zoom }: { clock: SharedValue<number>; zoom: number }) {
  const { palette } = useTheme()
  const drawn = useDerivedValue(() => cubicInOut(segment(clock.value % CYCLE, 0, RIDE)))
  const fade = useDerivedValue(() => quadOut(segment(clock.value % CYCLE, FADE_AT, 0.35)))
  const cube = useDerivedValue(() => {
    const p = drawn.value
    return [
      { translateX: 16 + 148 * p },
      { translateY: 60 - 44 * p },
      { rotate: (lerp(-12, 16, p) * Math.PI) / 180 },
    ]
  })
  const cubeOpacity = useDerivedValue(() => lerp(1, 0.2, fade.value))
  const trail = useDerivedValue(() => cubicInOut(segment(clock.value % CYCLE, GHOST_DELAY, RIDE)))
  const ghost = useDerivedValue(() => [
    { translateX: 126 * trail.value },
    { translateY: -38 * trail.value },
  ])
  const ghostOpacity = useDerivedValue(() => lerp(0.45 * trail.value, 0.2, fade.value))

  return (
    <View style={styles.center}>
      <Canvas style={{ width: (180 + PAD * 2) * zoom, height: (76 + PAD * 2) * zoom }}>
        <Group transform={[{ scale: zoom }, { translateX: PAD }, { translateY: PAD }]}>
          <Path path={CURVE} style="stroke" strokeWidth={2} color={palette.border} />
          <Path
            path={CURVE}
            style="stroke"
            strokeWidth={2.5}
            strokeCap="round"
            color={palette.primary}
            start={0}
            end={drawn}
          />
          <Group transform={ghost} opacity={ghostOpacity}>
            <RoundedRect
              x={8}
              y={52}
              width={16}
              height={16}
              r={5}
              color={alpha(palette.primary, 0.3)}
            />
          </Group>
          <Group transform={cube} opacity={cubeOpacity}>
            <RoundedRect
              x={-10}
              y={-4}
              width={20}
              height={20}
              r={6}
              color={alpha(VIOLET[600], 0.55)}
            >
              <BlurMask blur={8} style="normal" />
            </RoundedRect>
            <RoundedRect x={-10} y={-10} width={20} height={20} r={6}>
              <LinearGradient
                start={vec(-10, -10)}
                end={vec(10, 10)}
                colors={[VIOLET[400], VIOLET[600], VIOLET[800]]}
              />
            </RoundedRect>
            <RoundedRect
              x={-9.5}
              y={-9.5}
              width={19}
              height={19}
              r={5.5}
              style="stroke"
              strokeWidth={1}
              color={alpha(WHITE, 0.45)}
            />
          </Group>
        </Group>
      </Canvas>
    </View>
  )
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
})
