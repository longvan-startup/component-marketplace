import { StyleSheet, Text, View } from 'react-native'

import type { MobileThread } from '../../data/community-fixtures'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { RADII, SPACING } from '../../theme/tokens'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'

interface ThreadCardProps {
  thread: MobileThread
  onUpvote: () => void
  onOpen: () => void
  onInspectComponentSlug: (slug: string) => void
}

export function ThreadCard({ thread, onUpvote, onOpen, onInspectComponentSlug }: ThreadCardProps) {
  const { palette } = useTheme()
  const { t } = useLocale()

  const ideaLabel =
    thread.ideaStatus === 'released'
      ? t('communityStatusReleased')
      : thread.ideaStatus === 'in_progress'
        ? t('communityStatusInProgress')
        : thread.ideaStatus === 'planned'
          ? t('communityStatusPlanned')
          : null

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <ScalePressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={thread.title}
        style={styles.cardMain}
      >
        <View style={styles.metaRow}>
          <Text style={[styles.author, { color: palette.mutedForeground }]}>
            {thread.author.name}
          </Text>
          {thread.isSolved ? (
            <Text style={[styles.statusTag, { color: palette.accent }]}>
              {t('communitySolved')}
            </Text>
          ) : null}
          {ideaLabel ? (
            <Text style={[styles.statusTag, { color: palette.primary }]}>{ideaLabel}</Text>
          ) : null}
        </View>

        <Text style={[styles.title, { color: palette.foreground }]}>{thread.title}</Text>
        <Text numberOfLines={2} style={[styles.excerpt, { color: palette.mutedForeground }]}>
          {thread.excerpt}
        </Text>
      </ScalePressable>

      <View style={styles.footerRow}>
        <ScalePressable
          onPress={onUpvote}
          accessibilityRole="button"
          accessibilityState={{ selected: thread.viewerUpvoted }}
          style={[
            styles.voteBtn,
            {
              backgroundColor: thread.viewerUpvoted ? palette.primarySoft : palette.muted,
              borderColor: thread.viewerUpvoted ? palette.primary : 'transparent',
            },
          ]}
        >
          <LuvaIcon
            name="upvote"
            color={thread.viewerUpvoted ? palette.primary : palette.foreground}
            size={14}
          />
          <Text
            style={[
              styles.voteText,
              { color: thread.viewerUpvoted ? palette.primary : palette.foreground },
            ]}
          >
            {thread.upvoteCount}
          </Text>
        </ScalePressable>

        <Text style={[styles.replyCount, { color: palette.mutedForeground }]}>
          {thread.replies.length} {t('communityRepliesLabel')}
        </Text>

        {thread.componentSlug ? (
          <ScalePressable
            onPress={() => {
              if (thread.componentSlug) onInspectComponentSlug(thread.componentSlug)
            }}
            accessibilityRole="button"
            style={[styles.slugBtn, { borderColor: palette.border }]}
          >
            <Text style={[styles.slugText, { color: palette.primary }]}>
              {thread.componentSlug}
            </Text>
          </ScalePressable>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: RADII.card, borderWidth: 1, padding: SPACING.lg, gap: SPACING.md },
  cardMain: { gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  author: { fontSize: 12, fontWeight: '600' },
  statusTag: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  excerpt: { fontSize: 13, lineHeight: 19 },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, flexWrap: 'wrap' },
  voteBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  voteText: { fontSize: 13, fontWeight: '700' },
  replyCount: { fontSize: 12, fontWeight: '600' },
  slugBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  slugText: { fontSize: 11, fontWeight: '700' },
})
