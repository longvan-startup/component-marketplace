/**
 * Frame of the large drawings on the home cards. A
 * drawing is 358 wide and scales with the card. Same drawings as apps/web
 * components/home/deck/scenes.
 */
import { BlurMask, Canvas, Group, RoundedRect } from '@shopify/react-native-skia'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

import { VIOLET, VIOLET_INK } from '../../../../theme/scale'

const WIDTH = 358

export interface SceneProps {
  clock: SharedValue<number>
}

export function Scene({ height, children }: { height: number; children: ReactNode }) {
  const [area, setArea] = useState({ width: 0, height: 0 })
  const scale = Math.min(area.width / WIDTH, area.height / height)
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setArea(event.nativeEvent.layout)}
    >
      {scale > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Group
            transform={[
              { translateX: (area.width - WIDTH * scale) / 2 },
              { translateY: (area.height - height * scale) / 2 },
              { scale },
            ]}
          >
            {children}
          </Group>
        </Canvas>
      ) : null}
    </View>
  )
}

/** Soft shadow of a round box. */
export function Shadow({
  x,
  y,
  width,
  height,
  r,
}: Record<'x' | 'y' | 'width' | 'height' | 'r', number>) {
  return (
    <RoundedRect
      x={x}
      y={y + 16}
      width={width}
      height={height}
      r={r}
      color={VIOLET_INK}
      opacity={0.38}
    >
      <BlurMask blur={14} style="normal" />
    </RoundedRect>
  )
}

/** A line of text, drawn as a round bar. */
export function Bar({
  x,
  y,
  width,
  color,
  opacity = 1,
}: {
  x: number
  y: number
  width: number
  color: string
  opacity?: number
}) {
  return <RoundedRect x={x} y={y} width={width} height={14} r={7} color={color} opacity={opacity} />
}

export function radians(degrees: number): number {
  'worklet'
  return (degrees * Math.PI) / 180
}

export const INK = VIOLET_INK
export const LILAC = VIOLET[300]
export const SOFT = VIOLET[400]
