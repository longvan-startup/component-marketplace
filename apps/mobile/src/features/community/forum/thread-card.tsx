/** A thread in the feed: its group, author and status, then title, excerpt and actions. */
import { Pressable, StyleSheet, View } from 'react-native'

import type { ForumIdeaStatus, ThreadSummary } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { AMBER, alpha, EMERALD, SKY } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { shortDate, slugInitials } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { ActionPill, JoinButton, UpvotePill } from '../parts/pills'
import { GroupTile, Tag } from '../parts/tag'
import { SharePill } from './share-pill'

const IDEA_TONES: Partial<Record<ForumIdeaStatus, { 500: string; 600: string }>> = {
  planned: SKY,
  in_progress: AMBER,
  released: EMERALD,
}

export interface ThreadActions {
  onOpen: (id: string) => void
  onOpenGroup: (slug: string) => void
  onUpvote: (id: string) => void
  onToggleJoin: (slug: string) => void
}

function ThreadMeta({
  thread,
  onOpenGroup,
}: {
  thread: ThreadSummary
  onOpenGroup: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const slug = thread.componentSlug
  const dot = <Text style={[styles.small, { color: alpha(palette.mutedForeground, 0.6) }]}>·</Text>
  const idea = thread.ideaStatus
  const tone = idea ? IDEA_TONES[idea] : undefined
  return (
    <View style={styles.meta}>
      <GroupTile letters={slugInitials(slug)} accent={slug !== null} />
      <Pressable
        disabled={!slug}
        onPress={() => slug && onOpenGroup(slug)}
        hitSlop={8}
        accessibilityRole={slug ? 'button' : 'text'}
      >
        <Text style={[styles.slug, { color: palette.foreground }]}>c/{slug ?? 'luva-ui'}</Text>
      </Pressable>
      {dot}
      <Text style={[styles.small, { color: palette.mutedForeground }]}>
        {thread.author?.name ?? m.deletedAuthor}
      </Text>
      {dot}
      <Text style={[styles.small, { color: palette.mutedForeground }]}>
        {shortDate(thread.lastActivityAt, locale)}
      </Text>
      <Tag label={m.categories[thread.categorySlug]} />
      {thread.acceptedReplyId ? (
        <Tag label={m.badges.solved} tone={EMERALD[500]} ink={EMERALD[600]} />
      ) : null}
      {idea ? <Tag label={m.ideaStatus[idea]} tone={tone?.[500]} ink={tone?.[600]} /> : null}
    </View>
  )
}

export function ThreadCard({
  thread,
  upvoted,
  joined,
  actions,
}: {
  thread: ThreadSummary
  upvoted: boolean
  joined: boolean
  actions: ThreadActions
}) {
  const { palette } = useTheme()
  const slug = thread.componentSlug
  const open = () => actions.onOpen(thread.id)
  return (
    <View
      style={[
        styles.card,
        thread.isPinned
          ? {
              borderColor: alpha(palette.primary, 0.4),
              backgroundColor: palette.surface,
              boxShadow: `inset 0 1px 0 0 ${alpha(palette.primary, 0.48)}`,
            }
          : {
              borderColor: alpha(palette.border, 0.75),
              backgroundColor: alpha(palette.surface, 0.8),
            },
      ]}
    >
      <View style={styles.top}>
        <ThreadMeta thread={thread} onOpenGroup={actions.onOpenGroup} />
        {slug ? <JoinButton joined={joined} onPress={() => actions.onToggleJoin(slug)} /> : null}
      </View>
      <Pressable onPress={open} accessibilityRole="button">
        {({ pressed }) => (
          <Text style={[styles.title, { color: pressed ? palette.primary : palette.foreground }]}>
            {thread.title}
          </Text>
        )}
      </Pressable>
      <Text numberOfLines={3} style={[styles.excerpt, { color: palette.mutedForeground }]}>
        {thread.excerpt}
      </Text>
      <View style={styles.actions}>
        <UpvotePill
          count={thread.upvoteCount}
          upvoted={upvoted}
          onPress={() => actions.onUpvote(thread.id)}
        />
        <ActionPill
          label={String(thread.replyCount)}
          icon={(color) => <HubIcon name="forum" color={color} size={13} />}
          onPress={open}
        />
        <SharePill threadId={thread.id} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 12, overflow: 'hidden', borderRadius: 16, borderWidth: 1, padding: 16 },
  /* the join button drops under the details when both do not fit in one line */
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  slug: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  small: { fontSize: 12, lineHeight: 16 },
  title: { fontSize: 17, lineHeight: 23.4, fontWeight: '600', letterSpacing: -0.3 },
  excerpt: { fontSize: 14, lineHeight: 24 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 2 },
})
