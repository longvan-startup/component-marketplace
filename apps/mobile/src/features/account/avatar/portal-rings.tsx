/** Everything drawn around the portal: the light, the dashed ring and the dots. */
import {
  BlurMask,
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  RadialGradient,
  vec,
} from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import { type SharedValue, useDerivedValue, useReducedMotion } from 'react-native-reanimated'

import { backOut, segment, spin } from '../../../effects/timeline'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'

export const PORTAL = 240
/** the light reaches past the ring */
const PAD = 24
const MID = PORTAL / 2 + PAD
const CENTER = vec(MID, MID)
const DOTS = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2
  return { index, x: MID + Math.sin(angle) * 102, y: MID - Math.cos(angle) * 102 }
})

export function PortalRings({
  clock,
  touch,
}: {
  clock: SharedValue<number>
  touch: SharedValue<{ x: number; y: number }>
}) {
  const { palette } = useTheme()
  const light = useDerivedValue(() => vec(touch.value.x + PAD, touch.value.y + PAD))
  const ring = useDerivedValue(() => [{ rotate: spin(clock.value, 26) * Math.PI * 2 }])
  const orbit = useDerivedValue(() => [{ rotate: -spin(clock.value, 34) * Math.PI * 2 }])
  return (
    <Canvas style={styles.canvas} pointerEvents="none">
      <Circle c={CENTER} r={MID} opacity={0.7}>
        <RadialGradient
          c={light}
          r={MID * Math.SQRT2 * 0.62}
          colors={[alpha(palette.primary, 0.28), alpha(palette.primary, 0)]}
        />
      </Circle>
      <Group origin={CENTER} transform={ring}>
        <Circle
          c={CENTER}
          r={116}
          color={alpha(palette.primaryLight, 0.7)}
          style="stroke"
          strokeWidth={1.5}
          strokeCap="round"
        >
          <DashPathEffect intervals={[3, 9]} />
        </Circle>
      </Group>
      <Group origin={CENTER} transform={orbit}>
        {DOTS.map((dot) => (
          <Dot
            key={dot.index}
            dot={dot}
            clock={clock}
            color={palette.primaryLight}
            glow={palette.primary}
          />
        ))}
      </Group>
    </Canvas>
  )
}

function Dot({
  dot,
  clock,
  color,
  glow,
}: {
  dot: (typeof DOTS)[number]
  clock: SharedValue<number>
  color: string
  glow: string
}) {
  const reduced = useReducedMotion()
  const c = vec(dot.x, dot.y)
  const r = useDerivedValue(() =>
    reduced ? 4 : Math.max(0, 4 * backOut(segment(clock.value, dot.index * 0.03, 0.6), 3)),
  )
  return (
    <>
      <Circle c={c} r={r} color={glow}>
        <BlurMask blur={5} style="normal" />
      </Circle>
      <Circle c={c} r={r} color={color} />
    </>
  )
}

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    top: -PAD,
    left: -PAD,
    width: PORTAL + PAD * 2,
    height: PORTAL + PAD * 2,
  },
})
