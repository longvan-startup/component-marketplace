/** 84 seeded stars that twinkle and drift up with the scroll. */
import { Canvas, Picture, Skia } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { VIOLET, WHITE } from '../../../theme/scale'
import { buildStars } from './star-data'

const STARS = buildStars(84)

export function Starfield({
  width,
  height,
  clock,
  progress,
}: {
  width: number
  height: number
  clock: SharedValue<number>
  progress: SharedValue<number>
}) {
  const picture = useDerivedValue(() => {
    const recorder = Skia.PictureRecorder()
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height))
    const white = Skia.Paint()
    white.setColor(Skia.Color(WHITE))
    white.setAntiAlias(true)
    const violet = Skia.Paint()
    violet.setColor(Skia.Color(VIOLET[300]))
    violet.setAntiAlias(true)
    for (const star of STARS) {
      const y = (((star.y * height - progress.value * star.depth) % height) + height) % height
      const paint = star.violet ? violet : white
      paint.setAlphaf(star.alpha * (0.72 + 0.28 * Math.sin(clock.value * 1.4 + star.phase)))
      canvas.drawCircle(star.x * width, y, star.r, paint)
    }
    return recorder.finishRecordingAsPicture()
  })
  return (
    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Picture picture={picture} />
    </Canvas>
  )
}
