/** One reply and, under it, the replies to it. */
import { Pressable, StyleSheet, View } from 'react-native'

import { MAX_REPLY_DEPTH } from '../../../data/community/demo-state'
import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, EMERALD } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { shortDate } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { RoleMark } from '../parts/tag'

export interface ReplyListProps {
  replies: readonly ForumReply[]
  /** only questions have an accepted answer */
  question: boolean
  acceptedId: string | null
  onReply: (reply: ForumReply) => void
  onToggleAccepted: (id: string) => void
}

function ReplyHead({ reply, accepted }: { reply: ForumReply; accepted: boolean }) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const green = EMERALD[resolved === 'dark' ? 300 : 700]
  return (
    <View style={styles.head}>
      <View style={styles.author}>
        <Text style={[styles.small, styles.strong, { color: palette.foreground }]}>
          {reply.author?.name ?? m.deletedAuthor}
        </Text>
        {reply.author?.badge ? <RoleMark label={m.badges[reply.author.badge]} /> : null}
        <Text style={[styles.small, { color: palette.mutedForeground }]}>
          {shortDate(reply.createdAt, locale)}
        </Text>
      </View>
      {accepted ? (
        <View
          style={[
            styles.accepted,
            {
              borderColor: alpha(EMERALD[500], 0.4),
              backgroundColor: alpha(EMERALD[500], 0.15),
            },
          ]}
        >
          <HubIcon name="check" color={green} size={11} />
          <Text style={[styles.acceptedText, { color: green }]}>{m.acceptedAnswer}</Text>
        </View>
      ) : null}
    </View>
  )
}

export function ReplyItem({ reply, ...list }: ReplyListProps & { reply: ForumReply }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const accepted = list.acceptedId === reply.id
  const link = [styles.small, styles.link, { color: palette.mutedForeground }]
  const look = accepted
    ? { borderColor: alpha(EMERALD[500], 0.45), backgroundColor: alpha(EMERALD[500], 0.08) }
    : reply.isDeleted
      ? { borderColor: alpha(palette.border, 0.7), backgroundColor: alpha(palette.muted, 0.35) }
      : { borderColor: alpha(palette.border, 0.75), backgroundColor: alpha(palette.surface, 0.7) }
  return (
    <View
      style={
        reply.depth > 0
          ? [styles.nested, { borderLeftColor: alpha(palette.border, 0.8) }]
          : styles.root
      }
    >
      <View style={[styles.card, look, reply.isDeleted && styles.dashed]}>
        {reply.isDeleted ? (
          <Text style={[styles.small, styles.gone, { color: palette.mutedForeground }]}>
            {m.deletedReply}
          </Text>
        ) : (
          <>
            <ReplyHead reply={reply} accepted={accepted} />
            <Text selectable style={[styles.body, { color: alpha(palette.foreground, 0.9) }]}>
              {reply.body}
            </Text>
            <View style={styles.actions}>
              {reply.depth < MAX_REPLY_DEPTH ? (
                <Pressable
                  onPress={() => list.onReply(reply)}
                  hitSlop={10}
                  accessibilityRole="button"
                >
                  <Text style={link}>{m.replyAction}</Text>
                </Pressable>
              ) : null}
              {list.question ? (
                <Pressable
                  onPress={() => list.onToggleAccepted(reply.id)}
                  hitSlop={10}
                  accessibilityRole="button"
                >
                  <Text style={link}>{accepted ? m.unmarkAccepted : m.markAccepted}</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        )}
      </View>
      {list.replies
        .filter((child) => child.parentReplyId === reply.id)
        .map((child) => (
          <ReplyItem key={child.id} reply={child} {...list} />
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { paddingVertical: 16 },
  nested: { marginTop: 12, borderLeftWidth: 1, paddingLeft: 14 },
  card: { gap: 10, borderRadius: 12, borderWidth: 1, padding: 14 },
  dashed: { borderStyle: 'dashed' },
  head: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  author: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  small: { fontSize: 12, lineHeight: 16 },
  strong: { fontWeight: '600' },
  gone: { fontStyle: 'italic' },
  accepted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  acceptedText: { fontSize: 11, lineHeight: 16, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 24 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingTop: 2 },
  link: { fontWeight: '500' },
})
