/** Runs the sand on the UI thread and publishes one Skia picture per moved frame. */
import {
  AlphaType,
  BlendMode,
  ColorType,
  type SkColor,
  type SkImage,
  Skia,
  type SkPicture,
  type SkRect,
  type SkRSXform,
} from '@shopify/react-native-skia'
import { useCallback, useEffect, useState } from 'react'
import { useReducedMotion, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'

import { useFrameLoop } from '../../../../effects/use-frame-loop'
import {
  decodeGrains,
  GRAIN_STRIDE,
  grainColor,
  SAND,
  type SandPalette,
  SPLAT_LEVELS,
  SPLAT_SIZE,
  splatLevel,
  splatPixels,
} from './sand-data'
import { disperse, scatter, stepSand } from './sand-physics'

interface SandRun {
  grains: number[]
  home: number[]
  state: number[]
  forms: SkRSXform[]
  sources: SkRect[]
  colors: SkColor[]
}

const HALF = SPLAT_SIZE / 2
const STEP_S = 1 / 60

function makeSplat(): SkImage | null {
  const width = SPLAT_SIZE * SPLAT_LEVELS
  return Skia.Image.MakeImage(
    { width, height: SPLAT_SIZE, alphaType: AlphaType.Premul, colorType: ColorType.RGBA_8888 },
    Skia.Data.fromBytes(splatPixels()),
    width * 4,
  )
}

export function useSand(near: boolean, onScreen: boolean, palette: SandPalette, light: boolean) {
  const reduced = useReducedMotion()
  const run = useSharedValue<SandRun | null>(null)
  const picture = useSharedValue<SkPicture | null>(null)
  const splat = useSharedValue<SkImage | null>(null)
  const touch = useSharedValue({ x: -999, y: -999, active: false })
  const elapsed = useSharedValue(0)
  const [ready, setReady] = useState(false)

  const paint = useCallback(() => {
    'worklet'
    const sand = run.value
    const image = splat.value
    if (!sand || !image) return
    const recorder = Skia.PictureRecorder()
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, SAND.width, SAND.height))
    canvas.drawAtlas(image, sand.sources, sand.forms, Skia.Paint(), BlendMode.Modulate, sand.colors)
    picture.value = recorder.finishRecordingAsPicture()
  }, [picture, run, splat])

  const { sleep, wake } = useFrameLoop((dt) => {
    'worklet'
    const sand = run.value
    if (!sand) return false
    /* the web steps once per 60Hz frame; faster screens must not speed it up */
    elapsed.value += dt
    if (elapsed.value < STEP_S - 0.002) return true
    elapsed.value = 0
    const moving = stepSand(sand.home, sand.state, touch.value, (grain, x, y) => {
      sand.forms[grain]?.set(1, 0, x - HALF, y - HALF)
    })
    paint()
    return moving || touch.value.active
  })

  useEffect(() => {
    if (!near || ready) return
    const timer = setTimeout(() => {
      const grains = decodeGrains(require('../../../../../assets/sand-portraits.json'))
      splat.value = makeSplat()
      scheduleOnUI(() => {
        'worklet'
        const home: number[] = []
        for (let i = 0; i < grains.length; i += GRAIN_STRIDE) {
          home.push(grains[i] as number, grains[i + 1] as number)
        }
        const state = scatter(home, reduced)
        const forms: SkRSXform[] = []
        for (let i = 0; i < state.length; i += 4) {
          forms.push(
            Skia.RSXform(1, 0, (state[i] as number) - HALF, (state[i + 1] as number) - HALF),
          )
        }
        run.value = { grains: [...grains], home, state, forms, sources: [], colors: [] }
        scheduleOnRN(setReady, true)
      })
    }, 0)
    return () => clearTimeout(timer)
  }, [near, ready, reduced, run, splat])

  /* recolour on palette or theme change */
  useEffect(() => {
    if (!ready) return
    scheduleOnUI(() => {
      'worklet'
      const sand = run.value
      if (!sand) return
      const { grains } = sand
      const cells: SkRect[] = []
      for (let level = 0; level < SPLAT_LEVELS; level += 1) {
        cells.push(Skia.XYWHRect(level * SPLAT_SIZE, 0, SPLAT_SIZE, SPLAT_SIZE))
      }
      sand.sources = []
      sand.colors = []
      for (let i = 0; i < grains.length; i += GRAIN_STRIDE) {
        const luma = grains[i + 6] as number
        const rgba = grainColor(
          palette,
          light,
          grains[i + 2] as number,
          grains[i + 3] as number,
          grains[i + 4] as number,
          grains[i + 5] as number,
          luma,
        )
        sand.colors.push(new Float32Array(rgba))
        sand.sources.push(cells[splatLevel(light, luma)] as SkRect)
      }
      paint()
    })
  }, [light, paint, palette, ready, run])

  useEffect(() => {
    if (ready && onScreen && !reduced) wake()
    else sleep()
  }, [onScreen, ready, reduced, sleep, wake])

  const press = (x: number, y: number) => {
    if (reduced || !ready) return
    touch.value = { x, y, active: true }
    wake()
  }
  const release = () => {
    touch.value = { x: -999, y: -999, active: false }
  }
  const blow = () => {
    if (reduced || !ready) return
    scheduleOnUI(() => {
      'worklet'
      if (run.value) disperse(run.value.state)
    })
    wake()
  }

  return { blow, picture, press, ready, release }
}
