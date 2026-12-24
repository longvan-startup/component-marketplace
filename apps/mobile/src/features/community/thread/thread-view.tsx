/** A thread with its replies, inside the hub or on its own page. */
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha, ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { AuthBanner } from '../parts/auth-banner'
import { JoinButton } from '../parts/pills'
import { useCommunity } from '../state/community-context'
import { useThreadDetail } from '../state/use-thread-detail'
import { ReplyComposer } from './reply-composer'
import { ReplyItem } from './reply-item'
import { ThreadArticle } from './thread-article'

export function ThreadView({
  threadId,
  header,
  onOpenGroup,
  onBack,
}: {
  threadId: string
  /** sits over the thread on its own page */
  header?: (slug: string | null) => ReactNode
  onOpenGroup?: (slug: string) => void
  /** back to the list, inside the hub */
  onBack?: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const { joined, toggleJoin } = useCommunity()
  const detail = useThreadDetail(threadId)
  const [draft, setDraft] = useState('')
  const [target, setTarget] = useState<ForumReply | null>(null)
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
        <Button
          size="sm"
          variant="secondary"
          label={onBack ? m.hub.backToList : m.backToForum}
          onPress={onBack ?? (() => nav.openCommunity())}
        />
      </View>
    )
  }

  const submit = async () => {
    if (!(await detail.reply(draft, target?.id ?? null))) return
    setDraft('')
    setTarget(null)
  }
  const slug = thread.componentSlug
  return (
    <View style={styles.view}>
      {header?.(slug)}
      {detail.authPrompt ? <AuthBanner /> : null}
      {detail.errorText ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: ROSE[500] }]}>
          {detail.errorText}
        </Text>
      ) : null}
      <ThreadArticle
        thread={thread}
        replyCount={replies.filter((reply) => !reply.isDeleted).length}
        upvoted={detail.upvoted}
        join={
          onBack && slug ? (
            <JoinButton size="md" joined={joined.includes(slug)} onPress={() => toggleJoin(slug)} />
          ) : undefined
        }
        onUpvote={detail.upvote}
        onOpenGroup={onOpenGroup}
        onBack={onBack}
      />
      <ReplyComposer
        value={draft}
        target={target}
        onChange={setDraft}
        onCancelTarget={() => setTarget(null)}
        onSubmit={() => void submit()}
      />
      <View accessibilityLabel={m.repliesCount(replies.length)}>
        {replies
          .filter((reply) => !reply.parentReplyId)
          .map((reply, index) => (
            <View
              key={reply.id}
              style={index > 0 && [styles.divided, { borderTopColor: alpha(palette.border, 0.7) }]}
            >
              <ReplyItem
                reply={reply}
                replies={replies}
                question={thread.threadType === 'question'}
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
  view: { gap: 20 },
  loading: { paddingVertical: 48, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  missing: { alignItems: 'flex-start', gap: 16, padding: 24 },
  missingText: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  error: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  divided: { borderTopWidth: 1 },
})
