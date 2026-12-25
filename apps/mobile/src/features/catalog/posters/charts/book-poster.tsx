/** Order book: asks over bids. */
import { StyleSheet, View } from 'react-native'
import { alpha, EMERALD, WHITE, ZINC } from '../../../../theme/scale'
import { BOOK, ROSE, TINT } from '../ink'
import { Fill, StyledText } from '../poster-kit'

const ASKS = [82, 56, 34] as const

const BIDS = [38, 66, 88] as const

function BookRow({
  fill,
  color,
  tint,
  price,
  size,
}: Record<'fill' | 'size', number> & Record<'color' | 'tint' | 'price', string>) {
  return (
    <View style={styles.bookRow}>
      <View style={[styles.depth, { width: `${fill}%`, backgroundColor: alpha(tint, 0.25) }]} />
      <StyledText size={9} color={color}>
        {price}
      </StyledText>
      <StyledText size={9} color={ZINC[400]}>
        {size.toFixed(1)}
      </StyledText>
    </View>
  )
}

export function BookPoster() {
  return (
    <Fill color={BOOK.room}>
      <View style={styles.book}>
        {ASKS.map((pct, i) => (
          <BookRow
            key={pct}
            fill={pct}
            color={ROSE[400]}
            tint={ROSE[500]}
            price={`198.${54 - i * 4}`}
            size={14 + i * 9}
          />
        ))}
        <View style={styles.spread}>
          <StyledText size={9.5} color={EMERALD[400]} style={styles.bold}>
            ▲ 198.42
          </StyledText>
          <StyledText size={8} color={ZINC[400]}>
            2.0 bps
          </StyledText>
        </View>
        {BIDS.map((pct, i) => (
          <BookRow
            key={pct}
            fill={pct}
            color={EMERALD[400]}
            tint={TINT.emerald}
            price={`198.${38 - i * 4}`}
            size={18 + i * 11}
          />
        ))}
      </View>
    </Fill>
  )
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  book: {
    width: 186,
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.1),
    backgroundColor: BOOK.body,
    padding: 10,
  },
  bookRow: {
    height: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  depth: { position: 'absolute', top: 0, bottom: 0, right: 0, borderRadius: 2 },
  spread: {
    marginVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 4,
    backgroundColor: alpha(WHITE, 0.04),
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
})
