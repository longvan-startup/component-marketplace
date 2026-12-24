/**
 * Footer "Dot Mountain": the artwork's 642 dots. Under a finger they turn into
 * characters from a density ramp, flicker, and cool back to dots.
 */
import { Canvas, createPicture, matchFont, Picture, Skia } from '@shopify/react-native-skia'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useDerivedValue, useReducedMotion, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import DOTS from '../../../assets/footer-dots.json'
import { useFrameLoop } from '../../effects/use-frame-loop'
import { VIOLET } from '../../theme/scale'
import { MONO } from '../typography/fonts'

const VIEW_W = 1440
const VIEW_H = 350
const TRAIL_S = 0.7
const WAKE = 60
const WARM = 0.01
const RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@']
const LEAN_PX = 1.5
const DOT_SCALE = 1.5
const STRIDE = 4
const COUNT = DOTS.length / STRIDE

export function DotField() {
  const [width, setWidth] = useState(0)
  const height = (width * VIEW_H) / VIEW_W
  const k = width / VIEW_W
  const reduced = useReducedMotion()
  const font = useMemo(() => {
    const mono = matchFont({ fontFamily: MONO, fontSize: Math.max(8, 10 * k), fontWeight: '700' })
    return mono
  }, [k])
  const glyph = useMemo(() => {
    const box = font.measureText('#')
    return { dx: box.width / 2, dy: font.getSize() * 0.35 }
  }, [font])

  const heat = useSharedValue<number[]>(new Array(COUNT).fill(0))
  const pointer = useSharedValue<{ x: number; y: number } | null>(null)
  const frame = useSharedValue(0)

  const stamp = (px: number, py: number) => {
    'worklet'
    if (k === 0) return
    const x = px / k
    const y = py / k
    heat.modify((values) => {
      'worklet'
      for (let i = 0; i < COUNT; i += 1) {
        const d2 = ((DOTS[i * STRIDE] ?? 0) - x) ** 2 + ((DOTS[i * STRIDE + 1] ?? 0) - y) ** 2
        if (d2 >= WAKE * WAKE) continue
        const near = 1 - d2 / (WAKE * WAKE)
        values[i] = Math.min(1, (values[i] ?? 0) + near * near)
      }
      return values
    }, false)
  }

  const loop = useFrameLoop((dt) => {
    'worklet'
    const decay = Math.exp(-dt / TRAIL_S)
    if (pointer.value) stamp(pointer.value.x, pointer.value.y)
    let warm = pointer.value !== null
    heat.modify((values) => {
      'worklet'
      for (let i = 0; i < COUNT; i += 1) {
        const next = (values[i] ?? 0) * decay
        values[i] = next < WARM ? 0 : next
        if (next > WARM) warm = true
      }
      return values
    }, false)
    frame.value += 1
    return warm
  })

  const picture = useDerivedValue(() => {
    const tick = frame.value
    const values = heat.value
    const at = pointer.value
    return createPicture((canvas) => {
      const paint = Skia.Paint()
      paint.setAntiAlias(true)
      paint.setColor(Skia.Color(VIOLET[600]))
      for (let i = 0; i < COUNT; i += 1) {
        const px = (DOTS[i * STRIDE] ?? 0) * k
        const py = (DOTS[i * STRIDE + 1] ?? 0) * k
        const e = Math.min(1, values[i] ?? 0)
        let index = 0
        if (e > 0.02) {
          index = Math.round(e * (RAMP.length - 1))
          if ((tick + i) % 3 === 0 && e > 0.25) {
            index = Math.min(RAMP.length - 1, Math.max(0, index + (i % 2 ? 1 : -1)))
          }
        }
        if (index < 3) {
          paint.setAlphaf(DOTS[i * STRIDE + 3] ?? 1)
          canvas.drawCircle(px, py, (DOTS[i * STRIDE + 2] ?? 0) * k * DOT_SCALE, paint)
          continue
        }
        let lx = 0
        let ly = 0
        if (at) {
          const dist = Math.hypot(at.x - px, at.y - py) || 1
          const pull = LEAN_PX * e * Math.min(1, (WAKE * k) / dist)
          lx = ((at.x - px) / dist) * pull
          ly = ((at.y - py) / dist) * pull
        }
        paint.setAlphaf(Math.min(1, 0.55 + 0.45 * e))
        canvas.drawText(RAMP[index] ?? '', px + lx - glyph.dx, py + ly + glyph.dy, paint, font)
      }
    })
  })

  const { wake } = loop
  const move = Gesture.Pan()
    .enabled(!reduced)
    .activeOffsetX([-6, 6])
    .onBegin((event) => {
      pointer.value = { x: event.x, y: event.y }
      scheduleOnRN(wake)
    })
    .onUpdate((event) => {
      const last = pointer.value ?? event
      const steps = Math.max(1, Math.ceil(Math.hypot(event.x - last.x, event.y - last.y) / 6))
      for (let s = 1; s <= steps; s += 1) {
        stamp(last.x + ((event.x - last.x) * s) / steps, last.y + ((event.y - last.y) * s) / steps)
      }
      pointer.value = { x: event.x, y: event.y }
    })
    .onFinalize(() => {
      pointer.value = null
    })
  return (
    <GestureDetector gesture={move}>
      <View
        collapsable={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 ? (
          <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Picture picture={picture} />
          </Canvas>
        ) : null}
      </View>
    </GestureDetector>
  )
}
