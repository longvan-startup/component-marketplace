/**
 * The VIP motion shared by the Pro banner and the Pro price card: border beam,
 * twinkling sparks and the bobbing crown in one canvas, plus the light sweep.
 */
import { BlurMask, Canvas, Group, Path } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { type SharedValue, useDerivedValue } from 'react-native-reanimated'

import { VIOLET, WHITE } from '../../theme/scale'
import { BeamRing, VIP_BEAM } from '../beam-ring'
import { Shine } from '../shine'
import { sineInOut, yoyo } from '../timeline'
import { CROWN_PATH, SPARK_PATH } from './icon-paths'

export interface VipSpark {
  id: string
  /** percent of the card */
  left: number
  top: number
  size: number
}

interface CrownPlace {
  /** px from the right and top edges */
  right: number
  top: number
  size: number
}

function Spark({
  spark,
  index,
  width,
  height,
  clock,
}: {
  spark: VipSpark
  index: number
  width: number
  height: number
  clock: SharedValue<number>
}) {
  const scale = spark.size / 24
  const x = (spark.left / 100) * width + spark.size / 2
  const y = (spark.top / 100) * height + spark.size / 2
  const progress = useDerivedValue(() =>
    sineInOut(yoyo(clock.value, 0.8, index * 0.37, 0.5 + (index % 3) * 0.4)),
  )
  const transform = useDerivedValue(() => [
    { translateX: x },
    { translateY: y },
    { rotate: (progress.value * Math.PI) / 2 },
    { scale: scale * (0.3 + 0.7 * progress.value) },
    { translateX: -12 },
    { translateY: -12 },
  ])
  return (
    <Group transform={transform} opacity={progress}>
      <Path path={SPARK_PATH} color={VIOLET[200]} />
    </Group>
  )
}

export function VipOverlay({
  clock,
  width,
  height,
  radius,
  sparks,
  crown,
  shineStrength,
}: {
  clock: SharedValue<number>
  width: number
  height: number
  radius: number
  sparks: readonly VipSpark[]
  crown?: CrownPlace
  shineStrength: number
}) {
  const crownSize = crown?.size ?? 0
  const crownX = width - (crown?.right ?? 0) - crownSize / 2
  const crownY = (crown?.top ?? 0) + crownSize / 2
  const crownTransform = useDerivedValue(() => {
    const p = sineInOut(yoyo(clock.value, 1.8))
    return [
      { translateX: crownX },
      { translateY: crownY - 6 * p },
      { rotate: (8 * p * Math.PI) / 180 },
      { scale: crownSize / 24 },
      { translateX: -12 },
      { translateY: -12 },
    ]
  })

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius }]}>
      <View style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius }]}>
        <Shine
          clock={clock}
          parentWidth={width}
          widthRatio={0.25}
          skewDeg={-18}
          duration={1.5}
          gap={2.6}
          strength={shineStrength}
        />
      </View>
      <Canvas style={StyleSheet.absoluteFill}>
        {sparks.map((spark, index) => (
          <Spark
            key={spark.id}
            spark={spark}
            index={index}
            width={width}
            height={height}
            clock={clock}
          />
        ))}
        {crown ? (
          <Group transform={crownTransform}>
            <Path path={CROWN_PATH} color={VIOLET[300]}>
              <BlurMask blur={5} style="normal" />
            </Path>
            <Path path={CROWN_PATH} color={WHITE} />
          </Group>
        ) : null}
        <BeamRing
          clock={clock}
          width={width}
          height={height}
          radius={radius}
          thickness={2}
          duration={4.5}
          beam={VIP_BEAM}
        />
      </Canvas>
    </View>
  )
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } })
