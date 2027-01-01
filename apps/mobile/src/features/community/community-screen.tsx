/** The community tab, one place at a time. The menu, the filters and a new post are sheets over it. */
import type { CatalogComponent } from '@marketplace/shared'
import { useEffect, useRef } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { useChrome, useChromeScroll } from '../../shell/chrome-context'
import { LAYOUT } from '../../theme/tokens'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { useRevealInput } from '../../ui/use-reveal-input'
import { ChatPane } from './chat/chat-pane'
import { ComposeSheet } from './compose/compose-sheet'
import { FeedFilters } from './forum/feed-filters'
import { ForumPane } from './forum/forum-pane'
import { GuidePane } from './groups/guide-pane'
import { KindPane } from './groups/kind-pane'
import { ComposeButton } from './hub/compose-button'
import { MembersSheet } from './hub/members-sheet'
import { PlacesSheet } from './hub/places-sheet'
import { type Hub, type HubStart, useHub } from './state/use-hub'
import { ThreadView } from './thread/thread-view'

interface PaneProps {
  hub: Hub
  topInset: number
  scrollY: SharedValue<number>
}

function ThreadPane({
  hub,
  topInset,
  scrollY,
  threadId,
  items,
}: PaneProps & { threadId: string; items: readonly CatalogComponent[] }) {
  const keyboard = useKeyboardHeight()
  const scroll = useChromeScroll(scrollY)
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null)
  useRevealInput(ref, keyboard)
  return (
    <Animated.ScrollView
      ref={ref}
      {...scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: topInset,
        paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard + 16),
      }}
    >
      <ThreadView
        threadId={threadId}
        items={items}
        onOpenGroup={hub.openGroup}
        onBack={hub.goBack}
      />
    </Animated.ScrollView>
  )
}

export function CommunityScreen({
  items,
  topInset,
  scrollY,
  start,
}: {
  items: readonly CatalogComponent[]
  topInset: number
  scrollY: SharedValue<number>
  start: HubStart
}) {
  const hub = useHub(items, start)
  const { atEnd } = useChrome()
  const { threadId, kind, group, pane, nested, setCompose } = hub
  const frame = { hub, topInset, scrollY }

  const goBack = useRef(hub.goBack)
  goBack.current = hub.goBack
  useEffect(() => {
    if (!nested) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack.current()
      return true
    })
    return () => subscription.remove()
  }, [nested])

  /* every place opens at its top, with both bars in sight */
  const place = [pane, threadId, kind, group?.slug, hub.channel].join('|')
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the place changes
  useEffect(() => {
    scrollY.value = 0
    atEnd.value = false
  }, [place, scrollY, atEnd])

  return (
    <View style={styles.stage}>
      {pane === 'kind' && kind ? (
        <KindPane key={kind} {...frame} kind={kind} items={items} />
      ) : null}
      {pane === 'guide' && group ? <GuidePane key={group.slug} {...frame} item={group} /> : null}
      {pane === 'chat' ? <ChatPane hub={hub} topInset={topInset} /> : null}
      {pane === 'forum' && threadId ? (
        <ThreadPane {...frame} threadId={threadId} items={items} />
      ) : null}
      {pane === 'forum' && !threadId ? <ForumPane {...frame} /> : null}
      {hub.canPost ? <ComposeButton onPress={() => setCompose(hub.newPost())} /> : null}
      {hub.sheet === 'places' ? <PlacesSheet hub={hub} items={items} /> : null}
      {hub.sheet === 'members' && group ? <MembersSheet hub={hub} slug={group.slug} /> : null}
      {hub.sheet === 'filters' ? <FeedFilters hub={hub} /> : null}
      {hub.compose ? (
        <ComposeSheet
          items={items}
          start={hub.compose}
          onPublished={hub.showPublished}
          onClose={() => setCompose(null)}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({ stage: { flex: 1 } })
