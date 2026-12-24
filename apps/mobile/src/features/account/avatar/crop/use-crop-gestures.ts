/**
 * Drag to move, pinch to zoom. Past an edge the photo gives like a rubber band,
 * then springs back on release; a quick flick keeps gliding.
 */
import { useMemo } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import { elasticOut, quartOut } from '../../../../effects/timeline'
import {
  type CropState,
  clampCrop,
  coverScale,
  type ImageSize,
  MAX_ZOOM,
  scaleAt,
  stretchCrop,
  zoomAround,
} from './crop-math'

/** how far a flick carries on, in px for each px per ms */
const GLIDE = 220
const SPRING = {
  duration: 750,
  easing: (p: number) => {
    'worklet'
    return elasticOut(p, 0.6)
  },
}
const SLIDE = { duration: 600, easing: quartOut }

interface CropShared {
  scale: SharedValue<number>
  x: SharedValue<number>
  y: SharedValue<number>
}

export interface CropControl extends CropShared {
  /** opacity of the thirds grid */
  grid: SharedValue<number>
}

export function useCropGestures(size: ImageSize, diameter: number, stage: number) {
  const reduced = useReducedMotion()
  const scale = useSharedValue(coverScale(size, diameter))
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  /* flashes once on open to show how the photo is framed */
  const grid = useSharedValue(0)
  /* the drag as the finger moved it, before the rubber band */
  const drag = useSharedValue({ x: 0, y: 0 })
  const start = useSharedValue(1)

  return useMemo(() => {
    const read = (): CropState => {
      'worklet'
      return { scale: scale.value, x: x.value, y: y.value }
    }
    const put = (state: CropState) => {
      'worklet'
      scale.value = state.scale
      x.value = state.x
      y.value = state.y
    }
    const settle = (vx: number, vy: number) => {
      'worklet'
      const from = read()
      const target = clampCrop(
        { ...from, x: from.x + vx * GLIDE, y: from.y + vy * GLIDE },
        size,
        diameter,
      )
      grid.value = withTiming(0, { duration: 500 })
      if (reduced) return put(target)
      const inside = clampCrop(from, size, diameter)
      const motion = inside.x !== from.x || inside.y !== from.y ? SPRING : SLIDE
      scale.value = withTiming(target.scale, motion)
      x.value = withTiming(target.x, motion)
      y.value = withTiming(target.y, motion)
    }
    const hold = () => {
      'worklet'
      /* writing the current value stops the glide */
      put(read())
      drag.value = { x: x.value, y: y.value }
      grid.value = withTiming(1, { duration: 200 })
    }

    const pan = Gesture.Pan()
      .minDistance(0)
      .maxPointers(1)
      .onStart(hold)
      .onChange((event) => {
        drag.value = { x: drag.value.x + event.changeX, y: drag.value.y + event.changeY }
        put(stretchCrop({ scale: scale.value, ...drag.value }, size, diameter))
      })
      .onEnd((event) => settle(event.velocityX / 1000, event.velocityY / 1000))
    const pinch = Gesture.Pinch()
      .onStart(() => {
        hold()
        start.value = scale.value
      })
      .onUpdate((event) => {
        const min = coverScale(size, diameter)
        const next = Math.min(Math.max(start.value * event.scale, min), min * MAX_ZOOM)
        const anchor = { x: event.focalX - stage / 2, y: event.focalY - stage / 2 }
        put(stretchCrop(zoomAround(read(), next, anchor), size, diameter))
      })
      .onEnd(() => settle(0, 0))

    /** Slider position 0 to 1, zooming around the centre. */
    const setZoom = (progress: number) => {
      'worklet'
      put(clampCrop(zoomAround(read(), scaleAt(progress, size, diameter)), size, diameter))
    }
    const flashGrid = () => {
      if (reduced) return
      const beat = { duration: 250 }
      grid.value = withDelay(
        500,
        withSequence(withTiming(1, beat), withDelay(300, withTiming(0, beat))),
      )
    }
    const control: CropControl = { scale, x, y, grid }
    return { control, gesture: Gesture.Simultaneous(pan, pinch), setZoom, flashGrid }
  }, [scale, x, y, grid, drag, start, size, diameter, stage, reduced])
}
