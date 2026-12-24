/** Halftone dots that only show under the finger, drawn in one Skia picture. */
import { Canvas, Picture, Skia } from '@shopify/react-native-skia'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import {
  type SharedValue,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import artwork from '../../../assets/hero-dots.json'
import { VIOLET } from '../../theme/scale'
import { useFrameLoop } from '../use-frame-loop'
import { type DotGrid, gridDots, layoutDots, stepDots } from './press-math'

const EMPTY = Skia.PictureRecorder()
EMPTY.beginRecording(Skia.XYWHRect(0, 0, 1, 1))
const EMPTY_PICTURE = EMPTY.finishRecordingAsPicture()

export function DotPress({
  width,
  height,
  touch,
  grid,
}: {
  width: number
  height: number
  touch: SharedValue<{ x: number; y: number }>
  /** an even grid instead of the hero's halftone artwork; keep the object stable */
  grid?: DotGrid
}) {
  const reduced = useReducedMotion()
  const picture = useSharedValue(EMPTY_PICTURE)
  const dots = useSharedValue<number[]>([])

  useEffect(() => {
    dots.value = grid ? gridDots(grid, width, height) : layoutDots(artwork, width, height)
  }, [width, height, dots, grid])

  const { wake } = useFrameLoop((elapsed) => {
    'worklet'
    const dt = Math.min(1 / 30, elapsed)
    const recorder = Skia.PictureRecorder()
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height))
    const paint = Skia.Paint()
    paint.setAntiAlias(true)
    paint.setColor(Skia.Color(VIOLET[600]))
    const moving = stepDots(dots.value, touch.value.x, touch.value.y, dt, (x, y, r, opacity) => {
      paint.setAlphaf(opacity)
      canvas.drawCircle(x, y, r, paint)
    })
    picture.value = recorder.finishRecordingAsPicture()
    return moving || touch.value.x >= 0
  })

  useAnimatedReaction(
    () => touch.value.x >= 0,
    (pressed, before) => {
      if (pressed && !before && !reduced) scheduleOnRN(wake)
    },
  )

  return (
    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Picture picture={picture} />
    </Canvas>
  )
}
