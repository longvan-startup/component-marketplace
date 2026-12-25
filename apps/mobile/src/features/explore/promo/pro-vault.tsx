/** Pro vault emblem: glass orb, two counter-rotating orbits, two floating cards. */
import {
  BlurMask,
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Path,
  RadialGradient,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { InnerShadow } from '../../../effects/skia-shadow'
import { sineInOut, spin, yoyo } from '../../../effects/timeline'
import { alpha, SKY, VIOLET, WHITE } from '../../../theme/scale'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { ChartCard, PanelCard, VAULT_CARD } from './vault-cards'

const WIDTH = 256
const HEIGHT = 176
const PAD = 16
const C = vec(WIDTH / 2, HEIGHT / 2)
const TILT = (12 * Math.PI) / 180

function arc(start: number) {
  const path = Skia.PathBuilder.Make()
  path.addArc(Skia.XYWHRect(C.x - 67.5, C.y - 67.5, 135, 135), start, 90)
  return path.build()
}
const TOP_ARC = arc(-135)
const RIGHT_ARC = arc(-45)

/** Card centred at x, y that drifts vertically by `travel` and stays tilted. */
function useFloat(
  clock: SharedValue<number>,
  x: number,
  y: number,
  tilt: number,
  travel: number,
  duration: number,
) {
  return useDerivedValue(() => [
    { translateX: x },
    { translateY: y + travel * sineInOut(yoyo(clock.value, duration)) },
    { rotate: tilt },
    { translateX: -VAULT_CARD.width / 2 },
    { translateY: -VAULT_CARD.height / 2 },
  ])
}

export function ProVault({ clock }: { clock: SharedValue<number> }) {
  const cw = useDerivedValue(() => [{ rotate: spin(clock.value, 18) * Math.PI * 2 }])
  const ccw = useDerivedValue(() => [{ rotate: -spin(clock.value, 14) * Math.PI * 2 }])
  const left = useFloat(clock, 12 + 40, 32 + 48, -TILT, -7, 2.3)
  const right = useFloat(clock, WIDTH - 12 - 40, HEIGHT - 24 - 48, TILT, 7, 2.7)

  return (
    <View
      style={styles.wrap}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Canvas style={styles.canvas}>
        <Group transform={[{ translateX: PAD }, { translateY: PAD }]}>
          <Group transform={cw} origin={C}>
            <Circle c={C} r={87.5} style="stroke" strokeWidth={1} color={alpha(VIOLET[300], 0.35)}>
              <DashPathEffect intervals={[3, 3]} />
            </Circle>
            <Circle c={vec(C.x, C.y - 88)} r={4} color={WHITE}>
              <BlurMask blur={5} style="normal" />
            </Circle>
            <Circle c={vec(C.x, C.y - 88)} r={4} color={VIOLET[200]} />
          </Group>
          <Group transform={ccw} origin={C}>
            <Path path={TOP_ARC} style="stroke" strokeWidth={1} color={alpha(SKY[300], 0.6)} />
            <Path
              path={RIGHT_ARC}
              style="stroke"
              strokeWidth={1}
              color={alpha(VIOLET[300], 0.65)}
            />
          </Group>
          <Group transform={left}>
            <ChartCard />
          </Group>
          <Group transform={right}>
            <PanelCard />
          </Group>
          <Circle c={C} r={48} color={alpha(VIOLET[500], 0.65)}>
            <BlurMask blur={24} style="normal" />
          </Circle>
          <Circle c={C} r={48}>
            <RadialGradient
              c={vec(C.x - 19, C.y - 23)}
              r={98}
              colors={[
                alpha(WHITE, 0.78),
                alpha(VIOLET[400], 0.42),
                alpha(SKY[400], 0.28),
                'rgba(12, 10, 24, 0.85)',
              ]}
              positions={[0, 0.46, 0.76, 1]}
            />
          </Circle>
          <Group transform={[{ translateX: C.x - 48 }, { translateY: C.y - 48 }]}>
            <InnerShadow
              width={96}
              height={96}
              radius={48}
              dy={-8}
              blur={18}
              color={alpha(SKY[400], 0.28)}
            />
          </Group>
          <Circle c={C} r={47.5} style="stroke" strokeWidth={1} color={alpha(WHITE, 0.55)} />
          <Circle c={C} r={22} color={alpha(WHITE, 0.1)}>
            <BlurMask blur={1} style="normal" />
          </Circle>
          <Circle c={C} r={21.5} style="stroke" strokeWidth={1} color={alpha(WHITE, 0.3)} />
        </Group>
      </Canvas>
      <View style={styles.tag}>
        <Text style={styles.tagText}>PRO</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { width: WIDTH, height: HEIGHT, alignSelf: 'center' },
  canvas: {
    position: 'absolute',
    left: -PAD,
    top: -PAD,
    width: WIDTH + PAD * 2,
    height: HEIGHT + PAD * 2,
  },
  tag: {
    position: 'absolute',
    left: WIDTH / 2 + 22,
    top: HEIGHT / 2 - 56,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: alpha(VIOLET[200], 0.5),
    backgroundColor: VIOLET[600],
    boxShadow: `0px 0px 16px ${alpha(VIOLET[500], 0.9)}`,
  },
  tagText: {
    color: WHITE,
    fontFamily: MONO,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
})
