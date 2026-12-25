/** Dark stage with a violet aurora in the top right corner and fading dots. */
import { Canvas, Group, RadialGradient, Rect, vec } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'

import { alpha, VIOLET, WHITE, ZINC } from '../../theme/scale'
import { DotBackdrop } from '../dot-backdrop'

export function VipStage({ width, height }: { width: number; height: number }) {
  /* radial-gradient(115% 85% at 84% 12%): an ellipse, so draw a unit circle scaled */
  const rx = width * 1.15
  const ry = height * 0.85
  const cx = width * 0.84
  const cy = height * 0.12
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.base]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Group transform={[{ translateX: cx }, { translateY: cy }, { scaleX: rx }, { scaleY: ry }]}>
          <Rect x={-cx / rx} y={-cy / ry} width={width / rx} height={height / ry}>
            <RadialGradient
              c={vec(0, 0)}
              r={1}
              colors={[VIOLET[600], VIOLET[800], alpha(VIOLET[800], 0)]}
              positions={[0, 0.34, 0.76]}
            />
          </Rect>
        </Group>
      </Canvas>
      <DotBackdrop
        width={width}
        height={height}
        spacing={18}
        radius={1.2}
        color={alpha(WHITE, 0.13)}
        fade="to-left"
      />
    </View>
  )
}

/** Violet light falling from the top edge of the Pro price card. */
export function VipGlow({ width, height }: { width: number; height: number }) {
  const rx = width * 1.25
  const ry = height * 0.7
  return (
    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Group transform={[{ translateX: width / 2 }, { scaleX: rx }, { scaleY: ry }]}>
        <Rect x={-1} y={0} width={2} height={height / ry}>
          <RadialGradient
            c={vec(0, 0)}
            r={1}
            colors={[alpha(VIOLET[500], 0.38), alpha(VIOLET[500], 0)]}
            positions={[0, 0.68]}
          />
        </Rect>
      </Group>
    </Canvas>
  )
}

const styles = StyleSheet.create({ base: { backgroundColor: ZINC[900] } })
