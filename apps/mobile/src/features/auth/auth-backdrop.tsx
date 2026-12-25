/** Top of the auth pages: rippling dots, two soft glows and a rare shooting star. */
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Mask,
  RadialGradient,
  Rect,
  vec,
} from '@shopify/react-native-skia'
import { StyleSheet, useWindowDimensions } from 'react-native'

import { MeteorShower } from '../../effects/night/meteor-shower'
import { SandDots } from '../../effects/night/sand-dots'
import { useClock } from '../../effects/use-clock'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'

const HEIGHT = 460

export function AuthBackdrop() {
  const { palette } = useTheme()
  const { width } = useWindowDimensions()
  const clock = useClock(true)
  const color = palette.primary
  const fade = (
    <Rect x={0} y={0} width={width} height={HEIGHT}>
      <LinearGradient
        start={vec(0, 0)}
        end={vec(0, HEIGHT)}
        colors={[BLACK, alpha(BLACK, 0)]}
        positions={[0.35, 1]}
      />
    </Rect>
  )
  return (
    <Canvas pointerEvents="none" style={styles.canvas}>
      <Mask mask={fade}>
        <Group transform={[{ translateX: width / 2 }, { scaleX: width * 0.75 }, { scaleY: 160 }]}>
          <Circle c={vec(0, 0)} r={1}>
            <RadialGradient c={vec(0, 0)} r={1} colors={[alpha(color, 0.3), alpha(color, 0)]} />
          </Circle>
        </Group>
        <Circle cx={width - 32} cy={64} r={128}>
          <RadialGradient
            c={vec(width - 32, 64)}
            r={128}
            colors={[alpha(color, 0.22), alpha(color, 0)]}
          />
        </Circle>
        <SandDots clock={clock} color={color} opacity={0.7} />
        <MeteorShower width={width} height={HEIGHT} clock={clock} color={color} />
      </Mask>
    </Canvas>
  )
}

const styles = StyleSheet.create({
  canvas: { position: 'absolute', top: 0, left: 0, right: 0, height: HEIGHT },
})
