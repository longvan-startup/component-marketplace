/** Conic light that runs around a rounded border. Render inside a Skia Canvas. */
import { RoundedRect, SweepGradient, vec } from '@shopify/react-native-skia'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { alpha, VIOLET, WHITE } from '../theme/scale'
import { spin } from './timeline'

export interface BeamStops {
  colors: string[]
  positions: number[]
}

/** conic-gradient of the hero Pro pill */
export const PILL_BEAM: BeamStops = {
  colors: [
    alpha(VIOLET[500], 0),
    alpha(VIOLET[500], 0),
    VIOLET[500],
    VIOLET[300],
    VIOLET[500],
    alpha(VIOLET[500], 0),
  ],
  positions: [0, 0.58, 0.76, 0.85, 0.93, 1],
}

/** conic-gradient of the VIP cards */
export const VIP_BEAM: BeamStops = {
  colors: [
    alpha(VIOLET[400], 0),
    alpha(VIOLET[400], 0),
    VIOLET[400],
    WHITE,
    VIOLET[400],
    alpha(VIOLET[400], 0),
  ],
  positions: [0, 0.62, 0.78, 0.86, 0.92, 1],
}

export function BeamRing({
  clock,
  width,
  height,
  radius,
  thickness,
  duration,
  beam,
}: {
  clock: SharedValue<number>
  width: number
  height: number
  radius: number
  thickness: number
  duration: number
  beam: BeamStops
}) {
  const center = vec(width / 2, height / 2)
  /* CSS conic gradients start at 12 o'clock, Skia's at 3 o'clock */
  const transform = useDerivedValue(() => [
    { rotate: spin(clock.value, duration) * Math.PI * 2 - Math.PI / 2 },
  ])
  const half = thickness / 2
  return (
    <RoundedRect
      x={half}
      y={half}
      width={width - thickness}
      height={height - thickness}
      r={Math.min(radius, height / 2) - half}
      style="stroke"
      strokeWidth={thickness}
    >
      <SweepGradient
        c={center}
        origin={center}
        transform={transform}
        colors={beam.colors}
        positions={beam.positions}
      />
    </RoundedRect>
  )
}
