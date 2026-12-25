/**
 * The drawing of a home card. In a tall card still copies of it continue above and
 * below and fade out, the same as deck-art.tsx of the web.
 */
import type { ComponentType } from 'react'
import { StyleSheet, View } from 'react-native'
import { type SharedValue, useSharedValue } from 'react-native-reanimated'

import { echoRows } from './deck-math'

export type DeckDrawing = ComponentType<{ clock: SharedValue<number>; zoom: number }>

export function DeckArt({
  Art,
  clock,
  zoom,
  step,
  stillAt = 0,
}: {
  Art: DeckDrawing
  clock: SharedValue<number>
  /** 1 in a plain column, which has no room for copies */
  zoom: number
  /** distance between two rows, before the zoom */
  step: number
  /** the second of the motion that the copies show */
  stillAt?: number
}) {
  const still = useSharedValue(stillAt)
  return (
    <>
      {zoom > 1
        ? echoRows(step).map(({ row, opacity }) => (
            <View
              key={row}
              pointerEvents="none"
              style={[styles.layer, { opacity, transform: [{ translateY: row * step * zoom }] }]}
            >
              <Art clock={still} zoom={zoom} />
            </View>
          ))
        : null}
      <View pointerEvents="none" style={styles.layer}>
        <Art clock={clock} zoom={zoom} />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
})
