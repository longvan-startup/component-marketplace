/** Rotary knob, hold-to-confirm, spring file stack. */
import { Canvas, Circle, Line, SweepGradient, vec } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'

import { alpha, BLACK, SKY, WHITE, ZINC } from '../../../theme/scale'
import { AMBER, FILES, HOLD, KNOB, ROSE } from './ink'
import { Fade, Fill, Shimmer, Spin, StyledText } from './poster-kit'

const TICKS = Array.from({ length: 13 }, (_, i) => {
  const rad = ((-135 + (i / 12) * 270 - 90) * Math.PI) / 180
  return {
    i,
    from: vec(56 + Math.cos(rad) * 39, 56 + Math.sin(rad) * 39),
    to: vec(56 + Math.cos(rad) * 46, 56 + Math.sin(rad) * 46),
  }
})
const KNOB_CENTER = vec(32, 32)

export function KnobPoster() {
  return (
    <Fill color={KNOB.room}>
      <View style={styles.dial}>
        <Canvas style={StyleSheet.absoluteFill}>
          {TICKS.map((tick) => (
            <Line
              key={tick.i}
              p1={tick.from}
              p2={tick.to}
              strokeWidth={tick.i % 6 === 0 ? 2.2 : 1.5}
              strokeCap="round"
              color={tick.i <= 8 ? KNOB.lit : KNOB.off}
            />
          ))}
        </Canvas>
        <Spin style={styles.knob}>
          <Canvas style={styles.knobMetal}>
            <Circle c={KNOB_CENTER} r={32}>
              <SweepGradient
                c={KNOB_CENTER}
                colors={[...KNOB.metal]}
                positions={[0, 0.28, 0.52, 0.78, 1]}
                origin={KNOB_CENTER}
                transform={[{ rotate: ((210 - 90) * Math.PI) / 180 }]}
              />
            </Circle>
          </Canvas>
          <View style={styles.cap} />
          <View style={styles.pointer} />
        </Spin>
      </View>
    </Fill>
  )
}

export function HoldPoster() {
  return (
    <Fill color={HOLD.room}>
      <View style={styles.hold}>
        <View style={styles.progress} />
        <Shimmer colors={[alpha(WHITE, 0), alpha(WHITE, 0.25), alpha(WHITE, 0)]} />
        <View style={styles.holdRow}>
          <View style={styles.holdLabel}>
            <View style={styles.ring} />
            <StyledText size={10} color={WHITE} style={styles.semibold}>
              HOLD TO CONFIRM
            </StyledText>
          </View>
          <StyledText size={10} color={alpha(WHITE, 0.85)} style={styles.semibold}>
            64%
          </StyledText>
        </View>
      </View>
    </Fill>
  )
}

export function FilesPoster() {
  return (
    <Fill color={FILES.room}>
      <View style={styles.files}>
        <Fade index={0} rotate={-6} style={[styles.file, styles.fileBack]} />
        <Fade index={1} rotate={4} style={[styles.file, styles.fileMiddle]} />
        <View style={[styles.file, styles.fileFront]}>
          <View style={styles.tag}>
            <StyledText size={8} color={ZINC[200]}>
              DOC-01
            </StyledText>
          </View>
          <View style={styles.line} />
        </View>
      </View>
    </Fill>
  )
}

const styles = StyleSheet.create({
  semibold: { fontWeight: '600' },
  dial: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center' },
  knob: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 8px 18px ${alpha(BLACK, 0.65)}`,
  },
  knobMetal: { position: 'absolute', width: 64, height: 64 },
  cap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: alpha(BLACK, 0.5),
    backgroundColor: KNOB.cap,
  },
  pointer: {
    position: 'absolute',
    top: 6,
    width: 4,
    height: 12,
    borderRadius: 2,
    backgroundColor: AMBER[400],
  },
  hold: {
    width: 196,
    height: 44,
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(ROSE[400], 0.45),
    backgroundColor: HOLD.body,
    overflow: 'hidden',
  },
  progress: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '64%',
    backgroundColor: alpha(ROSE[600], 0.9),
  },
  holdRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12 },
  holdLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ring: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.8),
    backgroundColor: alpha(WHITE, 0.3),
  },
  files: { marginTop: 16, width: 144, height: 96 },
  file: { position: 'absolute', height: 64, borderRadius: 12, borderWidth: 1 },
  fileBack: {
    left: 8,
    right: 8,
    bottom: 20,
    borderColor: alpha(SKY[300], 0.25),
    backgroundColor: FILES.back,
  },
  fileMiddle: {
    left: 4,
    right: 4,
    bottom: 10,
    borderColor: alpha(BLACK, 0.15),
    backgroundColor: FILES.middle,
  },
  fileFront: {
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    justifyContent: 'space-between',
    borderColor: alpha(WHITE, 0.15),
    backgroundColor: FILES.front,
    boxShadow: `0 20px 25px -5px ${alpha(BLACK, 0.3)}`,
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: 4,
    backgroundColor: alpha(WHITE, 0.1),
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  line: { width: 80, height: 6, borderRadius: 3, backgroundColor: alpha(WHITE, 0.25) },
})
