import { StyleSheet, View } from 'react-native'

import { alpha, EMERALD, RED, VIOLET, WHITE, ZINC } from '../theme/scale'
import { MONO } from './typography/fonts'
import { Text } from './typography/text'

export function StageCategoryPill({ label }: { label: string }) {
  return (
    <View style={styles.catPill}>
      <Text numberOfLines={1} style={styles.catPillText}>
        {label}
      </Text>
    </View>
  )
}

export function StageDeprecatedPill({ label }: { label: string }) {
  return (
    <View style={[styles.catPill, styles.deprecatedPill]}>
      <Text style={[styles.catPillText, { color: RED[300] }]}>{label}</Text>
    </View>
  )
}

export function StageTierPill({ isPro }: { isPro: boolean }) {
  return (
    <View style={[styles.tierPill, isPro ? styles.proPill : styles.freePill]}>
      <Text style={[styles.tierText, { color: isPro ? WHITE : EMERALD[300] }]}>
        {isPro ? 'PRO' : 'FREE'}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  catPill: {
    height: 24,
    flexShrink: 1,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: alpha(ZINC[950], 0.8),
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.15),
  },
  catPillText: { color: ZINC[100], fontSize: 11, lineHeight: 15, fontWeight: '500' },
  deprecatedPill: {
    flexShrink: 0,
    backgroundColor: alpha(RED[950], 0.92),
    borderColor: alpha(RED[400], 0.5),
  },
  tierPill: {
    height: 24,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  proPill: { backgroundColor: alpha(VIOLET[600], 0.95), borderColor: alpha(VIOLET[300], 0.6) },
  freePill: { backgroundColor: alpha(EMERALD[950], 0.92), borderColor: alpha(EMERALD[400], 0.5) },
  tierText: {
    fontFamily: MONO,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
})
