/** Dot grid with optional violet glow and fade mask, drawn once in Skia. */
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Mask,
  Path,
  RadialGradient,
  Rect,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { useMemo } from 'react'
import { StyleSheet } from 'react-native'

import { alpha, BLACK } from '../theme/scale'

function dotPath(width: number, height: number, spacing: number, radius: number) {
  const path = Skia.PathBuilder.Make()
  for (let y = spacing / 2; y < height; y += spacing) {
    for (let x = spacing / 2; x < width; x += spacing) path.addCircle(x, y, radius)
  }
  return path.build()
}

export function DotBackdrop({
  width,
  height,
  spacing,
  radius,
  color,
  fade = 'none',
  glow,
}: {
  width: number
  height: number
  spacing: number
  radius: number
  color: string
  fade?: 'none' | 'ellipse' | 'to-left' | 'to-bottom'
  glow?: string
}) {
  const dots = useMemo(
    () => dotPath(width, height, spacing, radius),
    [width, height, spacing, radius],
  )
  const layer = <Path path={dots} color={color} />
  const mask =
    fade === 'ellipse' ? (
      <Group transform={[{ translateX: width / 2 }, { translateY: height * 0.55 }]}>
        <Group transform={[{ scaleX: width * 0.75 }, { scaleY: height * 0.65 }]}>
          <Circle c={vec(0, 0)} r={1}>
            <RadialGradient
              c={vec(0, 0)}
              r={1}
              colors={[BLACK, alpha(BLACK, 0)]}
              positions={[0, 0.78]}
            />
          </Circle>
        </Group>
      </Group>
    ) : (
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={fade === 'to-left' ? vec(width, 0) : vec(0, 0)}
          end={fade === 'to-left' ? vec(0, 0) : vec(0, height)}
          colors={[BLACK, alpha(BLACK, 0)]}
          positions={[0, fade === 'to-left' ? 0.64 : 0.48]}
        />
      </Rect>
    )

  return (
    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      {glow ? (
        <Group transform={[{ translateX: width / 2 }, { translateY: height }]}>
          <Group transform={[{ scaleX: width * 0.55 }, { scaleY: 150 }]}>
            <Circle c={vec(0, 0)} r={1}>
              <RadialGradient
                c={vec(0, 0)}
                r={1}
                colors={[glow, alpha(BLACK, 0)]}
                positions={[0, 0.75]}
              />
            </Circle>
          </Group>
        </Group>
      ) : null}
      {fade === 'none' ? layer : <Mask mask={mask}>{layer}</Mask>}
    </Canvas>
  )
}
