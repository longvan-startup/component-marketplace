/** One post in the feed: title, two lines of it, then who, where and when. */
import { Pressable, StyleSheet, View } from 'react-native'

import type { ThreadSummary } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { EMERALD } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { LikeButton, TextAction } from '../parts/actions'
import { shortDate } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'

export function ThreadRow({
  thread,
  upvoted,
  place,
  onOpen,
  onUpvote,
}: {
  thread: ThreadSummary
  upvoted: boolean
  /** the group or topic it was posted in, left out inside that group */
  place?: string
  onOpen: () => void
  onUpvote: () => void
}) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const meta = [styles.meta, { color: palette.mutedForeground }]
  return (
    <View style={styles.row}>
      <Pressable onPress={onOpen} accessibilityRole="button" style={styles.text}>
        {({ pressed }) => (
          <>
            <Text style={[styles.title, { color: pressed ? palette.primary : palette.foreground }]}>
              {thread.title}
            </Text>
            <Text numberOfLines={2} style={[styles.excerpt, { color: palette.mutedForeground }]}>
              {thread.excerpt}
            </Text>
          </>
        )}
      </Pressable>
      <View style={styles.foot}>
        <View style={styles.facts}>
          {thread.isPinned ? (
            <Text style={[styles.meta, styles.strong, { color: palette.foreground }]}>
              {m.badges.pinned}
            </Text>
          ) : null}
          <Text style={meta}>{thread.author?.name ?? m.deletedAuthor}</Text>
          {place ? <Text style={meta}>{place}</Text> : null}
          <Text style={meta}>{shortDate(thread.lastActivityAt, locale)}</Text>
          {thread.acceptedReplyId ? (
            <Text style={[styles.meta, { color: EMERALD[resolved === 'dark' ? 300 : 700] }]}>
              {m.badges.solved}
            </Text>
          ) : null}
          {thread.ideaStatus ? <Text style={meta}>{m.ideaStatus[thread.ideaStatus]}</Text> : null}
        </View>
        <LikeButton count={thread.upvoteCount} upvoted={upvoted} onPress={onUpvote} />
        <TextAction
          label={String(thread.replyCount)}
          accessibilityLabel={m.repliesCount(thread.replyCount)}
          icon={(color) => <HubIcon name="forum" color={color} size={16} />}
          onPress={onOpen}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingTop: 18, paddingBottom: 10 },
  text: { gap: 4 },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '600', letterSpacing: -0.3 },
  excerpt: { fontSize: 15, lineHeight: 22 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  facts: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10 },
  meta: { fontSize: 13, lineHeight: 20 },
  strong: { fontWeight: '500' },
})
