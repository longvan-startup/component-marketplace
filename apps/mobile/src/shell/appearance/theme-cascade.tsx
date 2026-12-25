/**
 * The theme switch. A picture of the old theme covers the app while violet tiles
 * grow over it and clear to the new theme underneath.
 */
import {
  Canvas,
  ClipOp,
  createPicture,
  Picture,
  type SkImage,
  Skia,
} from '@shopify/react-native-skia'
import { useEffect, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

import { whenCalm } from '../../effects/when-calm'
import { VIOLET } from '../../theme/scale'
import { layoutTiles, tilePath, tileProgress } from './theme-tiles'

const DURATION_MS = 1150
const SHADES = [VIOLET[300], VIOLET[500], VIOLET[800]]

export function ThemeCascade({
  image,
  origin,
  ready,
  onCover,
  onDone,
}: {
  image: SkImage
  origin: { x: number; y: number }
  /** the app under the picture already shows the new theme */
  ready: boolean
  /** the picture hides the app, so the colours can change under it */
  onCover: () => void
  onDone: () => void
}) {
  const { width, height } = useSafeAreaFrame()
  const tiles = useMemo(() => layoutTiles(width, height, origin), [width, height, origin])
  const progress = useSharedValue(0)

  useEffect(() => {
    whenCalm(() => {
      'worklet'
      if (!ready) {
        /* a second paint: the first one can reach the screen half uploaded */
        progress.value = -0.001
        requestAnimationFrame(() => requestAnimationFrame(() => scheduleOnRN(onCover)))
        return
      }
      const run = { duration: DURATION_MS, easing: Easing.linear }
      progress.value = withTiming(1, run, () => scheduleOnRN(onDone))
    })
  }, [progress, ready, onCover, onDone])

  const picture = useDerivedValue(() =>
    createPicture((canvas) => {
      const paint = Skia.Paint()
      const grown = tiles.map((tile) => tileProgress(tile, progress.value))
      const paths = tiles.map((tile, i) => tilePath(tile, grown[i] ?? 0))
      const open = Skia.PathBuilder.Make()
      for (const path of paths) if (path) open.addPath(path)
      canvas.save()
      canvas.clipPath(open.build(), ClipOp.Difference, true)
      canvas.drawImageRect(
        image,
        Skia.XYWHRect(0, 0, image.width(), image.height()),
        Skia.XYWHRect(0, 0, width, height),
        paint,
      )
      canvas.restore()
      paths.forEach((path, i) => {
        const tint = 1 - Math.min(1, Math.max(0, ((grown[i] ?? 0) - 0.3) / 0.6))
        if (!path || tint <= 0) return
        paint.setColor(Skia.Color(SHADES[tiles[i]?.shade ?? 0] ?? VIOLET[500]))
        paint.setAlphaf(tint)
        canvas.drawPath(path, paint)
      })
    }),
  )
  return (
    <View style={[StyleSheet.absoluteFill, styles.cover]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Picture picture={picture} />
      </Canvas>
    </View>
  )
}

const styles = StyleSheet.create({ cover: { zIndex: 200, elevation: 200 } })
