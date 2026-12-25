import { StyleSheet } from 'react-native'

/** Price block shared by the Free and Pro cards. */
export const priceStyles = StyleSheet.create({
  row: {
    marginTop: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 10,
  },
  price: { fontSize: 36, lineHeight: 40, fontWeight: '700', letterSpacing: -0.9 },
  period: { fontSize: 14, lineHeight: 20 },
  caption: { marginTop: 8, fontSize: 14, lineHeight: 20 },
})
