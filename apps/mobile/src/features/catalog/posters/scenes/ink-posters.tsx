/** Ink ribbon and colour curtain. */
import { Canvas, Group, RadialGradient, Rect, vec } from '@shopify/react-native-skia'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import { alpha, WHITE, ZINC } from '../../../../theme/scale'
import { CURTAIN, INK } from '../ink'
import { Fill, Shimmer, StyledText } from '../poster-kit'

/** Two soft ellipses: solid core, darker middle, gone at 74%. */
function InkCloud({
  colors,
  x,
  y,
  rx,
  ry,
}: { colors: readonly [string, string] } & Record<'x' | 'y' | 'rx' | 'ry', number>) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scaleX: rx }, { scaleY: ry }]}>
      <Rect x={-4} y={-4} width={8} height={8}>
        <RadialGradient
          c={vec(0, 0)}
          r={1}
          colors={[colors[0], colors[1], alpha(colors[1], 0)]}
          positions={[0, 0.45, 0.73]}
        />
      </Rect>
    </Group>
  )
}

export function InkPoster() {
  /* percentages of a 358x340 card with 24px bleed */
  const w = 406
  const h = 388
  return (
    <Fill color={INK.room}>
      <Canvas style={styles.ink}>
        <InkCloud colors={INK.right} x={w * 0.72} y={h * 0.58} rx={w * 0.58} ry={h * 0.42} />
        <InkCloud colors={INK.left} x={w * 0.32} y={h * 0.44} rx={w * 0.62} ry={h * 0.48} />
      </Canvas>
      <Shimmer colors={[alpha(INK.sheen, 0), alpha(INK.sheen, 0.3), alpha(INK.sheen, 0)]} />
    </Fill>
  )
}

export function CurtainPoster() {
  const diagonal = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } }
  return (
    <View style={styles.curtain}>
      <LinearGradient colors={CURTAIN.mono} {...diagonal} style={styles.half} />
      <LinearGradient colors={CURTAIN.color} {...diagonal} style={styles.half} />
      <View style={styles.seam} />
      <View style={styles.grip}>
        <StyledText size={9} color={WHITE}>
          ‹›
        </StyledText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ink: { position: 'absolute', left: -24, top: -24, width: 460, height: 420, opacity: 0.9 },
  curtain: { flex: 1, flexDirection: 'row', backgroundColor: CURTAIN.room },
  half: { width: '50%' },
  seam: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 2,
    marginLeft: -1,
    backgroundColor: WHITE,
  },
  grip: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.6),
    backgroundColor: ZINC[950],
    alignItems: 'center',
    justifyContent: 'center',
  },
})
