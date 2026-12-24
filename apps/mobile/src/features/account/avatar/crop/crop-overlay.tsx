/** Over the photo: the dimmed area outside the circle, the thirds grid and the drawn edge. */
import { Canvas, FillType, Group, Line, Path, Skia, vec } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

import { alpha } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'

export const CROP_STAGE = 288
export const CROP_DIAMETER = 232
const MID = CROP_STAGE / 2
const EDGE = MID - CROP_DIAMETER / 2
const FAR = CROP_STAGE - EDGE
const THIRDS = [EDGE + CROP_DIAMETER / 3, EDGE + (CROP_DIAMETER * 2) / 3]

const outside = Skia.PathBuilder.Make()
  .addRect(Skia.XYWHRect(0, 0, CROP_STAGE, CROP_STAGE))
  .addPath(Skia.Path.Circle(MID, MID, CROP_DIAMETER / 2))
  .setFillType(FillType.EvenOdd)
  .build()
const hole = Skia.Path.Circle(MID, MID, CROP_DIAMETER / 2)
const rim = Skia.Path.Circle(MID, MID, 117)

export function CropOverlay({
  grid,
  drawn,
}: {
  grid: SharedValue<number>
  /** 0 to 1, how much of the edge is drawn */
  drawn: SharedValue<number>
}) {
  const { palette } = useTheme()
  const line = alpha(palette.primaryForeground, 0.45)
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path path={outside} color={alpha(palette.background, 0.7)} />
      <Group clip={hole} opacity={grid}>
        {THIRDS.map((at) => (
          <Group key={at}>
            <Line p1={vec(at, EDGE)} p2={vec(at, FAR)} color={line} strokeWidth={1} />
            <Line p1={vec(EDGE, at)} p2={vec(FAR, at)} color={line} strokeWidth={1} />
          </Group>
        ))}
      </Group>
      <Group origin={vec(MID, MID)} transform={[{ rotate: -Math.PI / 2 }]}>
        <Path
          path={rim}
          start={0}
          end={drawn}
          color={palette.primaryLight}
          style="stroke"
          strokeWidth={2}
        />
      </Group>
    </Canvas>
  )
}
