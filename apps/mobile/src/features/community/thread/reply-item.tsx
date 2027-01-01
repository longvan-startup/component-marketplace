/** One reply and, under it, the replies to it. */
import { StyleSheet, View } from 'react-native'

import { MAX_REPLY_DEPTH } from '../../../data/community/demo-state'
import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { EMERALD } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { PictureGrid } from '../media/picture-grid'
import { TextAction } from '../parts/actions'
import { shortDate } from '../parts/format'

export interface ReplyListProps {
  replies: readonly ForumReply[]
  /** only questions have an accepted answer */
  question: boolean
  locked: boolean
  acceptedId: string | null
  onReply: (reply: ForumReply) => void
  onToggleAccepted: (id: string) => void
}

export function ReplyItem({ reply, ...list }: ReplyListProps & { reply: ForumReply }) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const accepted = list.acceptedId === reply.id
  return (
    <View
      style={reply.depth > 0 ? [styles.nested, { borderLeftColor: palette.border }] : styles.root}
    >
      {reply.isDeleted ? (
        <Text style={[styles.gone, { color: palette.mutedForeground }]}>{m.deletedReply}</Text>
      ) : (
        <>
          <View style={styles.head}>
            <Text style={[styles.name, { color: palette.foreground }]}>
              {reply.author?.name ?? m.deletedAuthor}
            </Text>
            {reply.author?.badge ? (
              <Text style={[styles.small, { color: palette.primary }]}>
                {m.badges[reply.author.badge]}
              </Text>
            ) : null}
            <Text style={[styles.small, { color: palette.mutedForeground }]}>
              {shortDate(reply.createdAt, locale)}
            </Text>
            {accepted ? (
              <Text style={[styles.small, { color: EMERALD[resolved === 'dark' ? 300 : 700] }]}>
                {m.acceptedAnswer}
              </Text>
            ) : null}
          </View>
          {reply.body ? (
            <Text selectable style={[styles.body, { color: palette.foreground }]}>
              {reply.body}
            </Text>
          ) : null}
          {reply.attachments?.length ? (
            <View style={styles.pictures}>
              <PictureGrid attachments={reply.attachments} maxWidth={280} />
            </View>
          ) : null}
          <View style={styles.actions}>
            {reply.depth < MAX_REPLY_DEPTH && !list.locked ? (
              <TextAction label={m.replyAction} onPress={() => list.onReply(reply)} />
            ) : null}
            {list.question ? (
              <TextAction
                label={accepted ? m.unmarkAccepted : m.markAccepted}
                onPress={() => list.onToggleAccepted(reply.id)}
              />
            ) : null}
          </View>
        </>
      )}
      {list.replies
        .filter((child) => child.parentReplyId === reply.id)
        .map((child) => (
          <ReplyItem key={child.id} reply={child} {...list} />
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { paddingTop: 18, paddingBottom: 10 },
  nested: { marginTop: 10, borderLeftWidth: 1, paddingLeft: 16 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  name: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  small: { fontSize: 13, lineHeight: 20 },
  gone: { fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  body: { marginTop: 2, fontSize: 15, lineHeight: 24 },
  pictures: { marginTop: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 18 },
})
