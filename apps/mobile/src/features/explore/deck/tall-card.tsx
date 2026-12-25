/**
 * The look of a home card: one plain colour, the words on top and a large drawing
 * below. Same as apps/web components/home/deck/deck-card.tsx.
 */
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { alpha, VIOLET, VIOLET_INK, WHITE } from '../../../theme/scale'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

const TONES = {
  violet: { ground: VIOLET[600], ink: WHITE },
  lilac: { ground: VIOLET[300], ink: VIOLET_INK },
  night: { ground: VIOLET[950], ink: WHITE },
} as const
export type DeckTone = keyof typeof TONES

export function TallCard({
  tone,
  index,
  title,
  text,
  children,
}: {
  tone: DeckTone
  index: number
  title: string
  text: string
  children: ReactNode
}) {
  const { ground, ink } = TONES[tone]
  return (
    <View style={[styles.card, { backgroundColor: ground }]}>
      <View style={styles.copy}>
        <Text style={[styles.index, { color: alpha(ink, 0.75) }]}>
          {String(index + 1).padStart(2, '0')}
        </Text>
        <Text style={[styles.title, { color: ink }]}>{title}</Text>
        <Text style={[styles.text, { color: alpha(ink, 0.88) }]}>{text}</Text>
      </View>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={styles.scene}
      >
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderRadius: 24, overflow: 'hidden', gap: 12, paddingBottom: 20 },
  copy: { gap: 10, paddingHorizontal: 26, paddingTop: 26 },
  index: { marginBottom: -6, fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  /* narrower than the card, so a long title does not leave one word on its last line */
  title: { maxWidth: 286, fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -1.19 },
  text: { fontSize: 16, lineHeight: 24 },
  scene: { flexGrow: 1, minHeight: 200 },
})
