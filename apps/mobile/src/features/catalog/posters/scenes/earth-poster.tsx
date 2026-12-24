/** Globe drawn in grains of sand. */
import { Canvas, Circle, Oval, RadialGradient, vec } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { alpha, BLACK, WHITE } from '../../../../theme/scale'
import { EARTH } from '../ink'
import { Fill, Spin } from '../poster-kit'

const BALL = 112

const EARTH_DOTS =
  '36,36 42,34 48,38 52,46 56,52 44,52 38,44 64,34 70,38 76,42 72,48 66,52 74,56 80,48 62,62 68,66 30,56 36,62 40,68 52,28 58,30 78,62 82,66'
    .split(' ')
    .map((pair) => {
      const [x = 0, y = 0] = pair.split(',').map(Number)
      return { id: pair, x, y }
    })

export function EarthPoster() {
  return (
    <Fill color={EARTH.room}>
      <Spin style={styles.ball}>
        <Canvas style={styles.ballCanvas}>
          <Circle cx={56} cy={56} r={56}>
            <RadialGradient c={vec(56, 56)} r={79} colors={[...EARTH.ball]} />
          </Circle>
          <Oval
            x={4}
            y={38}
            width={104}
            height={36}
            style="stroke"
            strokeWidth={1}
            color={alpha(WHITE, 0.08)}
          />
          {EARTH_DOTS.map((dot, i) => (
            <Circle
              key={dot.id}
              cx={dot.x}
              cy={dot.y}
              r={i % 4 === 0 ? 2.1 : 1.5}
              color={alpha(i % 5 === 0 ? EARTH.spark : EARTH.sand, 0.78)}
            />
          ))}
        </Canvas>
        <View style={styles.ballShade} />
      </Spin>
    </Fill>
  )
}

const styles = StyleSheet.create({
  ball: {
    width: BALL,
    height: BALL,
    borderRadius: BALL / 2,
    borderWidth: 1,
    borderColor: alpha(EARTH.rim, 0.25),
    overflow: 'hidden',
  },
  ballCanvas: { width: BALL, height: BALL },
  ballShade: {
    ...StyleSheet.absoluteFill,
    borderRadius: BALL / 2,
    boxShadow: `inset -8px -8px 20px ${alpha(BLACK, 0.75)}`,
  },
})
