/** Drawn parts of the launch screen: the grid, a logo block and a decoding letter. */
import {
  DashPathEffect,
  Group,
  type matchFont,
  Path,
  Skia,
  Text as SkiaText,
} from '@shopify/react-native-skia'
import { useMemo } from 'react'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { backOut, lerp, quadInOut, segment } from '../../effects/timeline'
import { cipherChar } from '../../shell/appearance/scramble'
import { BRAND_NAME } from '../logo/luva-logo'

const GRID = 128
export const WORD = BRAND_NAME.toUpperCase()
const CORNERS = [
  [2, 34],
  [18, 18],
  [34, 2],
] as const
/** side 24 with radius 6, the outline length the web traces */
const OUTLINE = 92

export function gridPath(width: number, height: number) {
  const path = Skia.PathBuilder.Make()
  const first = (size: number) => ((size - GRID) / 2) % GRID
  for (let x = first(width); x < width; x += GRID) path.moveTo(x, 0).lineTo(x, height)
  for (let y = first(height); y < height; y += GRID) path.moveTo(0, y).lineTo(width, y)
  return path.build()
}

export function Block({
  index,
  color,
  stroke,
  t,
}: {
  index: number
  color: string
  stroke: string
  t: SharedValue<number>
}) {
  const [x, y] = CORNERS[index] ?? CORNERS[0]
  const path = useMemo(() => {
    const builder = Skia.PathBuilder.Make()
    builder.addRRect(Skia.RRectXY(Skia.XYWHRect(x, y, 24, 24), 6, 6))
    return builder.build()
  }, [x, y])
  const phase = useDerivedValue(
    () => OUTLINE * (1 - quadInOut(segment(t.value, 0.18 + index * 0.1, 0.52))),
  )
  const fill = useDerivedValue(() => segment(t.value, 0.66 + index * 0.085, 0.34))
  const opacity = useDerivedValue(() => Math.min(1, Math.max(0, backOut(fill.value, 1.6))))
  const transform = useDerivedValue(() => [{ scale: lerp(0.84, 1, backOut(fill.value, 1.6)) }])
  return (
    <>
      <Path path={path} style="stroke" strokeWidth={1.8} color={stroke}>
        <DashPathEffect intervals={[OUTLINE, OUTLINE]} phase={phase} />
      </Path>
      <Group origin={{ x: x + 12, y: y + 12 }} transform={transform} opacity={opacity}>
        <Path path={path} color={color} />
      </Group>
    </>
  )
}

export function Glyph({
  index,
  x,
  y,
  color,
  font,
  t,
}: {
  index: number
  x: number
  y: number
  color: string
  font: ReturnType<typeof matchFont>
  t: SharedValue<number>
}) {
  const text = useDerivedValue(() => cipherChar(WORD, index, segment(t.value, 0.24, 0.78)))
  return <SkiaText font={font} text={text} x={x} y={y} color={color} />
}
