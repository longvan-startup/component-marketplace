/** The open thread: group, author, full text, tags and actions. */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { ThreadDetail } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { SharePill } from '../forum/share-pill'
import { shortDate } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { ActionPill, UpvotePill } from '../parts/pills'

export function ThreadArticle({
  thread,
  replyCount,
  upvoted,
  join,
  onUpvote,
  onOpenGroup,
  onBack,
}: {
  thread: ThreadDetail
  replyCount: number
  upvoted: boolean
  /** the join button, inside the hub only */
  join?: ReactNode
  onUpvote: () => void
  onOpenGroup?: (slug: string) => void
  onBack?: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const slug = thread.componentSlug
  const muted = { color: palette.mutedForeground }
  return (
    <View style={[styles.article, { borderBottomColor: alpha(palette.border, 0.8) }]}>
      <View style={styles.top}>
        <View style={styles.who}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={m.hub.backToList}
              style={[
                styles.back,
                {
                  borderColor: alpha(palette.border, 0.8),
                  backgroundColor: alpha(palette.muted, 0.6),
                },
              ]}
            >
              <HubIcon name="chevron-left" color={palette.foreground} size={16} />
            </Pressable>
          ) : null}
          <View style={styles.names}>
            <View style={styles.line}>
              <Pressable
                disabled={!slug || !onOpenGroup}
                onPress={() => slug && onOpenGroup?.(slug)}
                hitSlop={8}
              >
                <Text style={[styles.slug, { color: palette.foreground }]}>
                  c/{slug ?? 'luva-ui'}
                </Text>
              </Pressable>
              <Text style={[styles.small, muted]}>· {shortDate(thread.createdAt, locale)}</Text>
            </View>
            <Text style={[styles.small, muted]}>{thread.author?.name ?? m.deletedAuthor}</Text>
          </View>
        </View>
        {slug ? (
          <View style={styles.line}>
            {join}
            <Pressable
              onPress={() => nav.openComponent(slug)}
              hitSlop={6}
              accessibilityRole="link"
              style={[
                styles.component,
                { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.componentText, { color: palette.foreground }]}>
                {m.openComponent}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {thread.title}
      </Text>
      <Text selectable style={[styles.body, { color: alpha(palette.foreground, 0.92) }]}>
        {thread.body}
      </Text>
      {thread.tags.length > 0 ? (
        <View style={styles.tags}>
          {thread.tags.map((tag) => (
            <Text
              key={tag}
              style={[
                styles.tag,
                muted,
                {
                  borderColor: alpha(palette.border, 0.7),
                  backgroundColor: alpha(palette.muted, 0.5),
                },
              ]}
            >
              #{tag}
            </Text>
          ))}
        </View>
      ) : null}
      <View style={styles.actions}>
        <UpvotePill count={thread.upvoteCount} upvoted={upvoted} onPress={onUpvote} />
        <ActionPill label={m.repliesCount(replyCount)} />
        <SharePill threadId={thread.id} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  article: { gap: 16, borderBottomWidth: 1, paddingBottom: 20 },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  who: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
  },
  names: { flexShrink: 1 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  slug: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  small: { fontSize: 12, lineHeight: 16 },
  component: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  componentText: { fontFamily: MONO, fontSize: 11, lineHeight: 16, fontWeight: '500' },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.53 },
  body: { fontSize: 15, lineHeight: 28 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 4 },
})
