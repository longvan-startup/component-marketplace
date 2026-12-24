/**
 * CSS box shadows for a rounded shape in Skia. The library's own BoxShadow
 * fades with the fill of its box, so it cannot sit around see-through glass.
 */
import { BlurMask, DiffRect, Group, RoundedRect, rect, rrect } from '@shopify/react-native-skia'

export interface Shadow {
  dx?: number
  dy?: number
  /** CSS blur radius, twice the sigma Skia works with */
  blur: number
  color: string
}

interface ShadowProps extends Shadow {
  width: number
  height: number
  radius: number
}

/** Shadow outside the shape only, as CSS draws it. */
export function DropShadow({ width, height, radius, dx = 0, dy = 0, blur, color }: ShadowProps) {
  return (
    <Group clip={rrect(rect(0, 0, width, height), radius, radius)} invertClip>
      <RoundedRect x={dx} y={dy} width={width} height={height} r={radius} color={color}>
        <BlurMask blur={blur / 2} style="normal" />
      </RoundedRect>
    </Group>
  )
}

/** `box-shadow: inset`. */
export function InnerShadow({ width, height, radius, dx = 0, dy = 0, blur, color }: ShadowProps) {
  const reach = blur * 2 + Math.abs(dx) + Math.abs(dy)
  return (
    <Group clip={rrect(rect(0, 0, width, height), radius, radius)}>
      <DiffRect
        outer={rrect(rect(-reach, -reach, width + reach * 2, height + reach * 2), 0, 0)}
        inner={rrect(rect(dx, dy, width, height), radius, radius)}
        color={color}
      >
        <BlurMask blur={blur / 2} style="normal" />
      </DiffRect>
    </Group>
  )
}
