/** One post in the feed: title, two lines of it, then who, where and when. */
import type { ReactionKind } from '@marketplace/shared'
import { Image, Pressable, StyleSheet, View } from 'react-native'

import type { ThreadSummary } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, EMERALD, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { TextAction } from '../parts/actions'
import { shortDate } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { ReactionButton } from '../reactions/reaction-button'

export function ThreadRow({
  thread,
  reaction,
  place,
  onOpen,
  onReact,
}: {
  thread: ThreadSummary
  reaction: ReactionKind | undefined
  /** the group or topic it was posted in, left out inside that group */
  place?: string
  onOpen: () => void
  onReact: (kind: ReactionKind | null) => void
}) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const pictures = thread.attachments ?? []
  const [cover] = pictures
  const meta = [styles.meta, { color: palette.mutedForeground }]
  return (
    <View style={styles.row}>
      <Pressable onPress={onOpen} accessibilityRole="button" style={styles.top}>
        {({ pressed }) => (
          <>
            <View style={styles.text}>
              <Text
                style={[styles.title, { color: pressed ? palette.primary : palette.foreground }]}
              >
                {thread.title}
              </Text>
              <Text numberOfLines={2} style={[styles.excerpt, { color: palette.mutedForeground }]}>
                {thread.excerpt}
              </Text>
            </View>
            {cover ? (
              <View style={[styles.cover, { backgroundColor: palette.muted }]}>
                <Image source={{ uri: cover.url }} style={styles.picture} />
                {pictures.length > 1 ? (
                  <Text style={styles.more}>+{pictures.length - 1}</Text>
                ) : null}
              </View>
            ) : null}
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
        <ReactionButton count={thread.upvoteCount} reaction={reaction} onReact={onReact} />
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
  top: { flexDirection: 'row', gap: 14 },
  text: { flex: 1, gap: 4 },
  cover: { width: 72, height: 72, overflow: 'hidden', borderRadius: 10 },
  picture: { width: 72, height: 72 },
  more: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    overflow: 'hidden',
    borderRadius: 6,
    paddingHorizontal: 6,
    backgroundColor: alpha(BLACK, 0.6),
    color: WHITE,
    fontSize: 12,
    lineHeight: 20,
  },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '600', letterSpacing: -0.3 },
  excerpt: { fontSize: 15, lineHeight: 22 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  facts: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10 },
  meta: { fontSize: 13, lineHeight: 20 },
  strong: { fontWeight: '500' },
})
