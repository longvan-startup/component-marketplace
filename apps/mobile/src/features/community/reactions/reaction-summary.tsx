/** The faces people picked most, and how many people reacted in all. */
import { REACTION_EMOJI, topReactions } from '@marketplace/shared'
import { Text as PlainText, StyleSheet, View } from 'react-native'

import type { ThreadSummary } from '../../../data/community/types'
import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'

export function ReactionSummary({ thread }: { thread: ThreadSummary }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const kinds = topReactions(thread)
  if (kinds.length === 0) return null
  return (
    <View
      accessible
      accessibilityLabel={communityWriting[locale].reactionCount(thread.upvoteCount)}
      style={styles.row}
    >
      <PlainText style={styles.faces}>
        {kinds.map((kind) => REACTION_EMOJI[kind]).join('')}
      </PlainText>
      <Text style={[styles.count, { color: palette.mutedForeground }]}>{thread.upvoteCount}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  faces: { fontSize: 15, lineHeight: 22, letterSpacing: -2 },
  count: { fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] },
})
