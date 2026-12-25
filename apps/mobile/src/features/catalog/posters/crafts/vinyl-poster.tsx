/** Record half out of its sleeve. */
import { Canvas, Circle, SweepGradient, vec } from '@shopify/react-native-skia'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import { alpha, BLACK, WHITE } from '../../../../theme/scale'
import { VINYL } from '../ink'
import { Frame, Spin } from '../poster-kit'

const DISC = 94

const GROOVES = Array.from({ length: 12 }, (_, i) => i * 4 + 0.5)

const SHEEN = [0.16, 0, 0, 0.12, 0, 0, 0.16].map((o) => alpha(WHITE, o))

const SHEEN_AT = [0, 46 / 360, 170 / 360, 205 / 360, 250 / 360, 0.99, 1]

export function VinylPoster() {
  const c = vec(DISC / 2, DISC / 2)
  return (
    <Frame color={VINYL.room}>
      <LinearGradient
        colors={VINYL.deck}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.deck}
      >
        <View style={styles.disc}>
          <Spin style={styles.grooves}>
            <Canvas style={styles.grooveCanvas}>
              {GROOVES.map((r) => (
                <Circle
                  key={r}
                  c={c}
                  r={r}
                  style="stroke"
                  strokeWidth={1}
                  color={alpha(WHITE, 0.06)}
                />
              ))}
              <Circle c={c} r={DISC / 2}>
                <SweepGradient
                  c={c}
                  colors={SHEEN}
                  positions={SHEEN_AT}
                  origin={c}
                  transform={[{ rotate: ((25 - 90) * Math.PI) / 180 }]}
                />
              </Circle>
            </Canvas>
          </Spin>
          <View style={styles.label}>
            <View style={styles.hole} />
          </View>
        </View>
        <LinearGradient colors={VINYL.pivot} style={styles.pivot}>
          <View style={styles.arm}>
            <View style={styles.head} />
          </View>
        </LinearGradient>
      </LinearGradient>
    </Frame>
  )
}

const styles = StyleSheet.create({
  deck: {
    width: 132,
    height: 132,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: alpha(BLACK, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `inset 0 1px 0 ${alpha(WHITE, 0.85)}, 0 12px 26px ${alpha(VINYL.head, 0.18)}`,
  },
  disc: {
    width: 102,
    height: 102,
    borderRadius: 51,
    backgroundColor: VINYL.disc,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grooves: { position: 'absolute', left: 4, top: 4, width: DISC, height: DISC },
  grooveCanvas: { width: DISC, height: DISC },
  label: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: VINYL.label,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hole: { width: 8, height: 8, borderRadius: 4, backgroundColor: VINYL.hole },
  pivot: { position: 'absolute', right: 10, top: 10, width: 16, height: 16, borderRadius: 8 },
  arm: {
    position: 'absolute',
    left: 7,
    top: 8,
    width: 2,
    height: 64,
    borderRadius: 1,
    backgroundColor: VINYL.arm,
    transformOrigin: '50% 0%',
    transform: [{ rotate: '20deg' }],
  },
  head: {
    position: 'absolute',
    bottom: -4,
    left: -3,
    width: 8,
    height: 10,
    borderRadius: 1,
    backgroundColor: VINYL.head,
    transform: [{ rotate: '12deg' }],
  },
})
