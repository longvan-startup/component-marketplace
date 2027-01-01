/** A thread with its replies, inside the hub or on its own page. */
import type { CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { usePictures } from '../media/use-pictures'
import { JoinButton } from '../parts/actions'
import { AuthBanner } from '../parts/auth-banner'
import { groupName } from '../parts/group-name'
import { useCommunity } from '../state/community-context'
import { useThreadDetail } from '../state/use-thread-detail'
import { BackLink } from './back-link'
import { ReplyComposer } from './reply-composer'
import { ReplyItem } from './reply-item'
import { ThreadArticle } from './thread-article'

export function ThreadView({
  threadId,
  items,
  onOpenGroup,
  onBack,
}: {
  threadId: string
  items: readonly CatalogComponent[]
  onOpenGroup?: (slug: string) => void
  onBack: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const detail = useThreadDetail(threadId)
  const { joined, toggleJoin } = useCommunity()
  const [draft, setDraft] = useState('')
  const [target, setTarget] = useState<ForumReply | null>(null)
  const pictures = usePictures()
  const { thread, replies } = detail

  if (detail.loading) {
    return <Text style={[styles.loading, { color: palette.mutedForeground }]}>{m.loading}</Text>
  }
  if (!thread) {
    return (
      <View style={styles.missing}>
        <Text style={[styles.missingText, { color: palette.foreground }]}>
          {detail.failed ? m.loadError : m.threadNotFound}
        </Text>
        <Button size="sm" variant="secondary" label={m.backToFeed} onPress={onBack} />
      </View>
    )
  }

  const slug = thread.componentSlug
  const submit = async () => {
    if (!(await detail.reply(draft, target?.id ?? null, pictures.attachments))) return
    setDraft('')
    pictures.clear()
    setTarget(null)
  }
  return (
    <View style={styles.view}>
      <View style={styles.top}>
        <BackLink label={m.backToFeed} onPress={onBack} />
        {slug ? (
          <View style={styles.join}>
            <JoinButton
              joined={joined.includes(slug)}
              group={groupName(slug, items)}
              onPress={() => toggleJoin(slug)}
            />
          </View>
        ) : null}
      </View>
      {detail.authPrompt ? <AuthBanner /> : null}
      {detail.errorText ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>
          {detail.errorText}
        </Text>
      ) : null}
      <ThreadArticle
        thread={thread}
        reaction={detail.reaction}
        onReact={detail.react}
        items={items}
        onOpenGroup={onOpenGroup}
      />
      <View style={[styles.replies, { borderTopColor: palette.border }]}>
        <Text accessibilityRole="header" style={[styles.count, { color: palette.foreground }]}>
          {m.repliesCount(replies.filter((reply) => !reply.isDeleted).length)}
        </Text>
        {thread.isLocked ? (
          <Text style={[styles.error, { color: palette.mutedForeground }]}>{m.lockedNotice}</Text>
        ) : (
          <ReplyComposer
            value={draft}
            pictures={pictures}
            target={target}
            onChange={setDraft}
            onCancelTarget={() => setTarget(null)}
            onSubmit={() => void submit()}
          />
        )}
      </View>
      <View>
        {replies
          .filter((reply) => !reply.parentReplyId)
          .map((reply, index) => (
            <View
              key={reply.id}
              style={index > 0 && [styles.divided, { borderTopColor: palette.border }]}
            >
              <ReplyItem
                reply={reply}
                replies={replies}
                question={thread.threadType === 'question'}
                locked={thread.isLocked}
                acceptedId={thread.acceptedReplyId ?? null}
                onReply={setTarget}
                onToggleAccepted={detail.toggleAccepted}
              />
            </View>
          ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  view: { gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  join: { flexShrink: 1 },
  loading: { paddingVertical: 48, textAlign: 'center', fontSize: 15, lineHeight: 22 },
  missing: { alignItems: 'flex-start', gap: 16, paddingVertical: 24 },
  missingText: { fontSize: 15, lineHeight: 22 },
  error: { fontSize: 14, lineHeight: 20 },
  replies: { gap: 12, marginTop: 8, borderTopWidth: 1, paddingTop: 20 },
  count: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  divided: { borderTopWidth: 1 },
})
