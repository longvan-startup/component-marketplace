/** Vernier ruler and folded paper. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import { alpha, BLACK } from '../../../../theme/scale'
import { Text } from '../../../../ui/typography/text'
import { PAPER, RULER, VINYL } from '../ink'
import { Frame, StyledText } from '../poster-kit'

const TICKS = [10, 12, 16, 12, 22, 14, 18, 28, 36, 44, 34, 24, 18, 14, 22, 12, 16, 12, 10].map(
  (height, index) => ({ id: `t${index}`, height, center: index === 9 }),
)

export function RulerPoster() {
  return (
    <Frame color={RULER.room}>
      <View style={styles.readout}>
        <StyledText size={30} color={RULER.digits} style={styles.digits}>
          085
        </StyledText>
        <StyledText size={11} color={RULER.unit} style={styles.semibold}>
          mm
        </StyledText>
      </View>
      <LinearGradient colors={RULER.body} style={styles.ruler}>
        {TICKS.map((tick) => (
          <View
            key={tick.id}
            style={[
              styles.tick,
              {
                height: tick.height,
                backgroundColor: tick.center ? RULER.needle : alpha(RULER.tick, 0.55),
              },
            ]}
          />
        ))}
        <View style={styles.needle} />
      </LinearGradient>
    </Frame>
  )
}

function PaperRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.paperRow}>
      <StyledText size={9} color={PAPER.body}>
        {label}
      </StyledText>
      <StyledText size={9} color={PAPER.ink} style={styles.semibold}>
        {value}
      </StyledText>
    </View>
  )
}

export function PaperPoster() {
  return (
    <Frame color={PAPER.room}>
      <View style={styles.paper}>
        <View style={[styles.sheet, styles.sheetTop]}>
          <StyledText size={8} color={PAPER.note} style={styles.receipt}>
            RECEIPT · #LV-4082
          </StyledText>
          <Text style={styles.paperTitle}>Luva Studio Pro</Text>
        </View>
        <View style={[styles.sheet, styles.sheetFold]}>
          <PaperRow label="Tier" value="Pro MIT" />
        </View>
        <View style={[styles.sheet, styles.sheetEnd]}>
          <PaperRow label="Registry" value="@luva/*" />
        </View>
      </View>
    </Frame>
  )
}

const styles = StyleSheet.create({
  readout: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 12 },
  digits: { fontWeight: '700', letterSpacing: -0.75, lineHeight: 36 },
  semibold: { fontWeight: '600' },
  ruler: {
    width: '100%',
    maxWidth: 236,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(BLACK, 0.14),
    paddingHorizontal: 12,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  tick: { width: 1.5, borderRadius: 1 },
  needle: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: '50%',
    width: 2,
    marginLeft: -1,
    backgroundColor: RULER.needle,
  },
  paper: { width: '100%', maxWidth: 206 },
  sheet: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderColor: alpha(BLACK, 0.12),
    borderWidth: 1,
    backgroundColor: PAPER.sheet,
  },
  sheetTop: { borderBottomWidth: 0, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  sheetFold: {
    borderStyle: 'dashed',
    borderBottomWidth: 0,
    backgroundColor: PAPER.fold,
    transformOrigin: '50% 0%',
    transform: [{ perspective: 680 }, { rotateX: '-24deg' }],
  },
  sheetEnd: {
    marginTop: -4,
    borderStyle: 'dashed',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    boxShadow: `0 12px 20px ${alpha(VINYL.head, 0.16)}`,
    transformOrigin: '50% 0%',
    transform: [{ perspective: 680 }, { rotateX: '16deg' }],
  },
  receipt: { letterSpacing: 0.8 },
  paperTitle: { marginTop: 2, fontSize: 11, fontWeight: '700', color: PAPER.ink },
  paperRow: { flexDirection: 'row', justifyContent: 'space-between' },
})
