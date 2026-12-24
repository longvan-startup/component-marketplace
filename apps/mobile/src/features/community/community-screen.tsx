/** The community tab: the web's hub, with its drawer and member list as side sheets. */
import type { CatalogComponent } from '@marketplace/shared'
import { useEffect, useRef } from 'react'
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native'

import { useNav } from '../../shell/nav/nav-context'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT } from '../../theme/tokens'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { type ScrollRef, useRevealInput } from '../../ui/use-reveal-input'
import { ChatPane } from './chat/chat-pane'
import { ForumPane } from './forum/forum-pane'
import { ExplorePane } from './groups/explore-pane'
import { GuidePane } from './groups/guide-pane'
import { Topbar } from './hub/topbar'
import { MemberSheet } from './nav/member-sheet'
import { NavDrawer } from './nav/nav-drawer'
import { type HubStart, useHub } from './state/use-hub'
import { ThreadView } from './thread/thread-view'

export function CommunityScreen({
  items,
  topInset,
  start,
}: {
  items: readonly CatalogComponent[]
  topInset: number
  start: HubStart
}) {
  const { palette } = useTheme()
  const nav = useNav()
  const hub = useHub(items, start)
  const keyboard = useKeyboardHeight()
  const scroll = useRef<ScrollRef>(null)
  useRevealInput(scroll, keyboard)
  const { threadId, setThreadId } = hub

  useEffect(() => {
    if (!threadId) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setThreadId(null)
      return true
    })
    return () => subscription.remove()
  }, [threadId, setThreadId])

  const closeSheet = () => hub.setSheet(null)
  return (
    <View style={[styles.stage, { paddingTop: topInset }]}>
      <View style={[styles.hub, { borderTopColor: alpha(palette.border, 0.8) }]}>
        <Topbar hub={hub} />
        {hub.pane === 'explore' ? <ExplorePane items={items} onOpen={hub.openGroup} /> : null}
        {hub.pane === 'guide' && hub.group ? (
          <GuidePane item={hub.group} onOpenChannel={hub.openChannel} />
        ) : null}
        {hub.pane === 'chat' ? <ChatPane hub={hub} /> : null}
        {hub.pane === 'forum' && !threadId ? <ForumPane hub={hub} /> : null}
        {hub.pane === 'forum' && threadId ? (
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.thread,
              { paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard + 16) },
            ]}
          >
            <ThreadView
              threadId={threadId}
              onOpenGroup={hub.openGroup}
              onBack={() => setThreadId(null)}
            />
          </ScrollView>
        ) : null}
      </View>
      {hub.sheet === 'nav' ? <NavDrawer items={items} hub={hub} /> : null}
      {hub.sheet === 'info' && hub.hasMembers ? (
        <MemberSheet
          messages={hub.messages}
          threads={hub.feed.threads}
          onClose={closeSheet}
          onOpenComponent={(slug) => {
            closeSheet()
            nav.openComponent(slug)
          }}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { flex: 1 },
  hub: { flex: 1, borderTopWidth: 1 },
  thread: { padding: 16 },
})
