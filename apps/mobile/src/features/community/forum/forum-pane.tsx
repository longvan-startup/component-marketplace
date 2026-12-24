/** The feed: toolbar, thread cards that load as you scroll, and the open thread. */
import { useMemo } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Button } from '../../../ui/controls/button'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { Entrance } from '../parts/entrance'
import { useCommunity } from '../state/community-context'
import { type ForumFeed, THREADS_PER_PAGE } from '../state/use-forum-feed'
import type { Hub } from '../state/use-hub'
import { ForumToolbar } from './forum-toolbar'
import { type ThreadActions, ThreadCard } from './thread-card'

function FeedNotice({ feed }: { feed: ForumFeed }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const muted = { color: palette.mutedForeground }
  if (feed.status === 'loading') return <Text style={[styles.loading, muted]}>{m.loading}</Text>
  const failed = feed.status === 'failed'
  return (
    <View
      style={[
        styles.notice,
        failed ? styles.failed : styles.empty,
        { borderColor: palette.border, backgroundColor: alpha(palette.surface, 0.5) },
      ]}
    >
      {failed ? (
        <>
          <Text style={[styles.body, muted]}>{m.loadError}</Text>
          <Button
            size="sm"
            variant="secondary"
            label={m.retryAction}
            onPress={() => void feed.load()}
          />
        </>
      ) : (
        <>
          <Text style={[styles.emptyTitle, { color: palette.foreground }]}>{m.emptyTitle}</Text>
          <Text style={[styles.body, muted]}>{m.emptyBody}</Text>
        </>
      )}
    </View>
  )
}

function LoadMore({ feed }: { feed: ForumFeed }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const busy = feed.status === 'more'
  return (
    <ScalePressable
      onPress={() => void feed.loadMore()}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ busy }}
      style={[
        styles.more,
        { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
        busy && styles.busy,
      ]}
    >
      <Text style={[styles.moreText, { color: palette.foreground }]}>
        {busy ? m.loadingMore : m.loadMoreThreads(feed.remaining)}
      </Text>
    </ScalePressable>
  )
}

export function ForumPane({ hub }: { hub: Hub }) {
  const { joined, toggleJoin } = useCommunity()
  const keyboard = useKeyboardHeight()
  const { feed, openGroup, setThreadId } = hub
  const { upvote, query } = feed
  const listed = feed.status === 'ready' || feed.status === 'more'
  const threads = listed ? feed.threads : []
  const actions: ThreadActions = {
    onOpen: setThreadId,
    onOpenGroup: openGroup,
    onUpvote: (id) => void upvote(id),
    onToggleJoin: toggleJoin,
  }
  /* a new filter plays the entrance again, a new page only on its own cards */
  const filterKey = useMemo(() => Object.values(query).join('|'), [query])
  return (
    <FlatList
      data={threads}
      keyExtractor={(thread) => `${filterKey}|${thread.id}`}
      extraData={[joined, feed.upvotedIds]}
      ListHeaderComponent={<ForumToolbar hub={hub} />}
      ListEmptyComponent={<FeedNotice feed={feed} />}
      ListFooterComponent={
        threads.length > 0 && feed.remaining > 0 ? <LoadMore feed={feed} /> : undefined
      }
      ItemSeparatorComponent={Gap}
      onEndReached={() => {
        if (listed && feed.remaining > 0) void feed.loadMore()
      }}
      onEndReachedThreshold={0.25}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.list,
        { paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard) },
      ]}
      renderItem={({ item, index }) => (
        <Entrance order={index % THREADS_PER_PAGE}>
          <ThreadCard
            thread={item}
            upvoted={feed.upvotedIds.includes(item.id)}
            joined={item.componentSlug !== null && joined.includes(item.componentSlug)}
            actions={actions}
          />
        </Entrance>
      )}
    />
  )
}

const Gap = () => <View style={styles.gap} />

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 20 },
  gap: { height: 12 },
  loading: { paddingVertical: 40, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  notice: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: 24,
  },
  failed: { gap: 12, paddingVertical: 40 },
  empty: { gap: 8, paddingVertical: 48 },
  body: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
  emptyTitle: { textAlign: 'center', fontSize: 16, lineHeight: 24, fontWeight: '600' },
  more: {
    minHeight: 40,
    alignSelf: 'center',
    justifyContent: 'center',
    marginTop: 20,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  moreText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  busy: { opacity: 0.6 },
})
