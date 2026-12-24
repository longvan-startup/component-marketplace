/** One floating glass block of the pricing hero: its movement and its surface. */
import {
  Group,
  LinearGradient,
  processTransform3d,
  Rect,
  RoundedRect,
  rect,
  rrect,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { DropShadow, InnerShadow } from '../../../../effects/skia-shadow'
import { lerp, sineInOut, yoyo } from '../../../../effects/timeline'
import { alpha, WHITE } from '../../../../theme/scale'
import type { GlassBlock } from './glass-blocks'

const PERSPECTIVE = 950
const GLINT = 2.6
const GLINT_CYCLE = GLINT + 0.55 * 2 + 1.8
const ROUND = 0.26

function corners(from: GlassBlock['from'], s: number) {
  if (from === 'tl') return { start: vec(0, 0), end: vec(s, s) }
  if (from === 'bl') return { start: vec(0, s), end: vec(s, 0) }
  return { start: vec(s, 0), end: vec(0, s) }
}

/** Where a block is now, as a transform and as the outline it covers on the canvas. */
export function useBlockPlace(
  block: GlassBlock,
  rig: number,
  center: { x: number; y: number },
  clock: SharedValue<number>,
  pulse: SharedValue<number>,
) {
  const s = rig * block.size
  const x = (block.x + block.size / 2 - 0.5) * rig
  const y = (block.y + block.size / 2 - 0.5) * rig
  const depth = PERSPECTIVE / (PERSPECTIVE - block.z)
  const transform = useDerivedValue(() => {
    const p = sineInOut(yoyo(clock.value, block.duration, block.delay))
    const rad = Math.PI / 180
    return [
      { translateX: center.x },
      { translateY: center.y },
      { scale: pulse.value },
      { translateX: x },
      { translateY: y + lerp(-block.floatY / 2, block.floatY, p) },
      { perspective: PERSPECTIVE },
      { rotateY: lerp(-0.45 * block.rotY, block.rotY, p) * rad },
      { rotateZ: lerp(-0.45 * block.rotZ, block.rotZ, p) * rad },
      { scale: depth },
      { translateX: -s / 2 },
      { translateY: -s / 2 },
    ]
  })
  const outline = useDerivedValue(() =>
    Skia.PathBuilder.Make()
      .addRRect(rrect(rect(0, 0, s, s), s * ROUND, s * ROUND))
      .transform(processTransform3d(transform.value))
      .build(),
  )
  return { size: s, transform, outline }
}

export type BlockPlace = ReturnType<typeof useBlockPlace>

/** The tinted glass itself, without the blur of what lies behind it. */
export function GlassSurface({
  block,
  place,
  index,
  dark,
  clock,
  faint = false,
}: {
  block: GlassBlock
  place: BlockPlace
  index: number
  dark: boolean
  clock: SharedValue<number>
  /** seen blurred through another block, so its fine edge light is left out */
  faint?: boolean
}) {
  const s = place.size
  const shape = rrect(rect(0, 0, s, s), s * ROUND, s * ROUND)
  const { start, end } = corners(block.from, s)
  const glint = useDerivedValue(() => {
    const p = Math.min(1, Math.max(0, ((clock.value % GLINT_CYCLE) - index * 0.55) / GLINT))
    const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2
    return [{ translateX: lerp(-1.4, 2.6, eased) * (s / 2) }, { skewX: (-24 * Math.PI) / 180 }]
  })
  return (
    <Group transform={place.transform}>
      <DropShadow {...block.drop} width={s} height={s} radius={s * ROUND} />
      <Group clip={shape}>
        <Rect x={0} y={0} width={s} height={s}>
          <LinearGradient start={start} end={end} colors={dark ? block.fillDark : block.fill} />
        </Rect>
        {faint
          ? null
          : block.glows.map((glow) => (
              <InnerShadow key={glow.color} {...glow} width={s} height={s} radius={s * ROUND} />
            ))}
        <Rect x={0} y={0} width={s} height={s}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(s / 2, s / 2)}
            colors={[alpha(WHITE, 0.3), alpha(WHITE, 0)]}
          />
        </Rect>
        <Group transform={glint} opacity={0.8}>
          <Rect x={0} y={0} width={s / 2} height={s}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(s / 2, 0)}
              colors={[alpha(WHITE, 0), alpha(WHITE, 0.45), alpha(WHITE, 0)]}
            />
          </Rect>
        </Group>
      </Group>
      <RoundedRect
        x={0.5}
        y={0.5}
        width={s - 1}
        height={s - 1}
        r={s * ROUND}
        style="stroke"
        strokeWidth={1}
        color={alpha(WHITE, dark ? 0.35 : 0.55)}
      />
    </Group>
  )
}
