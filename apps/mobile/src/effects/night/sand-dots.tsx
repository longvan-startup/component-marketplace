/** The rippling dot field, as a Skia fill to place inside a canvas. */
import { Fill, Shader, Skia } from '@shopify/react-native-skia'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { SAND_SHADER } from './sand-ripple'

const effect = Skia.RuntimeEffect.Make(SAND_SHADER)

export function SandDots({
  clock,
  color,
  opacity,
}: {
  clock: SharedValue<number>
  color: string
  opacity: number
}) {
  const [r = 0, g = 0, b = 0] = Skia.Color(color)
  const uniforms = useDerivedValue(() => ({ time: clock.value, color: [r, g, b], opacity }))
  if (!effect) return null
  return (
    <Fill>
      <Shader source={effect} uniforms={uniforms} />
    </Fill>
  )
}
