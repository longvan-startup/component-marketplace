/** The feed: posts under each other, more of them as you scroll. */
import { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useChromeScroll } from '../../../shell/chrome-context'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { Entrance } from '../parts/entrance'
import { type ForumFeed, THREADS_PER_PAGE } from '../state/use-forum-feed'
import type { Hub } from '../state/use-hub'
import { FeedHead } from './feed-head'
import { ThreadRow } from './thread-row'

/** Room for the compose button under the last post. */
const COMPOSE_ROOM = 64

function FeedNotice({ feed }: { feed: ForumFeed }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const failed = feed.status === 'failed'
  return (
    <View style={styles.notice}>
      <Text style={[styles.body, { color: palette.mutedForeground }]}>
        {feed.status === 'loading' ? m.loading : failed ? m.loadError : m.empty}
      </Text>
      {failed ? (
        <Button
          size="sm"
          variant="secondary"
          label={m.retryAction}
          onPress={() => void feed.load()}
        />
      ) : null}
    </View>
  )
}

export function ForumPane({
  hub,
  topInset,
  scrollY,
}: {
  hub: Hub
  topInset: number
  scrollY: SharedValue<number>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const keyboard = useKeyboardHeight()
  const scroll = useChromeScroll(scrollY)
  const { feed, group } = hub
  const { query } = feed
  const listed = feed.status === 'ready' || feed.status === 'more'
  const threads = listed ? feed.threads : []
  const more = threads.length > 0 && feed.remaining > 0
  /* a new filter plays the entrance again, a new page only on its own posts */
  const filterKey = useMemo(() => Object.values(query).join('|'), [query])
  return (
    <Animated.FlatList
      {...scroll}
      data={threads}
      keyExtractor={(thread) => `${filterKey}|${thread.id}`}
      extraData={feed.upvotedIds}
      ListHeaderComponent={<FeedHead hub={hub} />}
      ListEmptyComponent={<FeedNotice feed={feed} />}
      ListFooterComponent={
        more ? (
          <Button
            variant="ghost"
            label={feed.status === 'more' ? m.loading : m.loadMore}
            disabled={feed.status === 'more'}
            onPress={() => void feed.loadMore()}
          />
        ) : undefined
      }
      onEndReached={() => {
        if (listed && feed.remaining > 0) void feed.loadMore()
      }}
      onEndReachedThreshold={0.25}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: topInset + 8,
        paddingBottom: Math.max(LAYOUT.tabBarClearance + COMPOSE_ROOM, keyboard),
      }}
      renderItem={({ item, index }) => (
        <Entrance order={index % THREADS_PER_PAGE}>
          <View style={index > 0 && { borderTopWidth: 1, borderTopColor: palette.border }}>
            <ThreadRow
              thread={item}
              upvoted={feed.upvotedIds.includes(item.id)}
              place={
                group
                  ? undefined
                  : item.componentSlug
                    ? hub.nameOf(item.componentSlug)
                    : m.categories[item.categorySlug]
              }
              onOpen={() => hub.setThreadId(item.id)}
              onUpvote={() => void feed.upvote(item.id)}
            />
          </View>
        </Entrance>
      )}
    />
  )
}

const styles = StyleSheet.create({
  notice: { alignItems: 'center', gap: 12, paddingVertical: 48 },
  body: { textAlign: 'center', fontSize: 15, lineHeight: 22 },
})
