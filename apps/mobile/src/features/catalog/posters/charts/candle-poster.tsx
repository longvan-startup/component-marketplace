/** Market candles with a moving average. */
import { Canvas, Path, Skia } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { alpha, WHITE } from '../../../../theme/scale'
import { CANDLE } from '../ink'
import { Frame, PulseBar, StyledText } from '../poster-kit'

const CANDLES = [
  { id: 'c0', up: true, top: 44, body: 18, from: 36, to: 68 },
  { id: 'c1', up: false, top: 40, body: 14, from: 34, to: 60 },
  { id: 'c2', up: true, top: 34, body: 20, from: 26, to: 58 },
  { id: 'c3', up: true, top: 24, body: 16, from: 18, to: 46 },
  { id: 'c4', up: false, top: 28, body: 14, from: 22, to: 48 },
  { id: 'c5', up: true, top: 20, body: 22, from: 12, to: 46 },
  { id: 'c6', up: false, top: 24, body: 12, from: 18, to: 42 },
  { id: 'c7', up: true, top: 14, body: 18, from: 8, to: 38 },
  { id: 'c8', up: true, top: 10, body: 16, from: 4, to: 30 },
] as const

const AVERAGE = Skia.Path.MakeFromSVGString(
  'M8 54L32 48L56 44L80 34L104 35L128 28L152 29L176 20L194 16',
)

const CHART_WIDTH = 212

export function CandlePoster() {
  return (
    <Frame color={CANDLE.room} pad={20}>
      <View style={styles.market}>
        <View style={styles.marketHead}>
          <StyledText size={10} color={CANDLE.text} style={styles.ticker}>
            LUVA{' '}
            <StyledText size={10} color={CANDLE.price}>
              $198.40
            </StyledText>
          </StyledText>
          <StyledText size={9.5} color={CANDLE.up} style={styles.medium}>
            +4.82%
          </StyledText>
        </View>
        <View style={styles.candles}>
          <View style={[styles.marketLine, { top: '33.3%' }]} />
          <View style={[styles.marketLine, { top: '66.6%' }]} />
          {CANDLES.map((c, index) => {
            const backgroundColor = c.up ? CANDLE.up : CANDLE.down
            return (
              <View key={c.id} style={styles.candle}>
                <View
                  style={[styles.wick, { top: c.from, height: c.to - c.from, backgroundColor }]}
                />
                <PulseBar
                  index={index}
                  style={[styles.body, { top: c.top, height: c.body, backgroundColor }]}
                />
              </View>
            )
          })}
          {AVERAGE ? (
            <Canvas pointerEvents="none" style={styles.average}>
              <Path
                path={AVERAGE}
                style="stroke"
                strokeWidth={1.5}
                color={alpha(CANDLE.average, 0.85)}
                transform={[{ scaleX: CHART_WIDTH / 200 }]}
              />
            </Canvas>
          ) : null}
        </View>
      </View>
    </Frame>
  )
}

const styles = StyleSheet.create({
  medium: { fontWeight: '500' },
  market: {
    width: 238,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.1),
    backgroundColor: CANDLE.board,
    padding: 12,
  },
  marketHead: {
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  ticker: { fontWeight: '600', letterSpacing: 0.5 },
  candles: {
    height: 74,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  marketLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: alpha(WHITE, 0.06),
  },
  candle: { width: 12, height: '100%' },
  wick: { position: 'absolute', left: 5.4, width: 1.25 },
  body: { position: 'absolute', left: 2, width: 8, borderRadius: 1.5 },
  average: { position: 'absolute', left: 0, top: 0, width: CHART_WIDTH, height: 74 },
})
