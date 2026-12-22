import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useCallback, useMemo, useState } from 'react'
import { PanResponder, SafeAreaView, StyleSheet, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'

import { AccountScreen } from '../features/account/account-screen'
import { CatalogScreen } from '../features/catalog/catalog-screen'
import { ComponentSheet } from '../features/catalog/component-sheet'
import { CommunityScreen } from '../features/community/community-screen'
import { ExploreScreen } from '../features/explore/explore-screen'
import { useLocale } from '../i18n/locale-context'
import { resolveSwipeTabDelta } from '../motion/springs'
import { useTheme } from '../theme/theme-context'
import { LAYOUT } from '../theme/tokens'
import { FloatingTabBar, type MobileTabId, type TabDescriptor } from '../ui/floating-tab-bar'
import { useMobileAppState } from './app-state'

const TAB_ORDER: readonly MobileTabId[] = ['explore', 'catalog', 'community', 'account']

interface MobileShellProps {
  apiBaseUrl: string
}

export function MobileShell({ apiBaseUrl }: MobileShellProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const state = useMobileAppState(apiBaseUrl)

  const [activeTab, setActiveTab] = useState<MobileTabId>('explore')
  const [selectedComponent, setSelectedComponent] = useState<CatalogComponent | null>(null)

  const totalUnread = state.channels.reduce((sum, ch) => sum + ch.unreadCount, 0)

  const tabs: TabDescriptor[] = useMemo(
    () => [
      { id: 'explore', label: t('tabExplore'), icon: 'explore' },
      { id: 'catalog', label: t('tabCatalog'), icon: 'catalog' },
      { id: 'community', label: t('tabCommunity'), icon: 'community', badgeCount: totalUnread },
      { id: 'account', label: t('tabAccount'), icon: 'account' },
    ],
    [t, totalUnread],
  )

  const openCatalog = useCallback(
    (category?: CatalogCategory) => {
      if (category) {
        state.setFilter({ ...state.filter, category })
      }
      setActiveTab('catalog')
    },
    [state],
  )

  const inspectBySlug = useCallback(
    (slug: string) => {
      const found = state.items.find((item) => item.slug === slug)
      if (found) setSelectedComponent(found)
    },
    [state.items],
  )

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 26 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.8,
        onPanResponderRelease: (_, gesture) => {
          const delta = resolveSwipeTabDelta(gesture.dx, gesture.vx)
          if (delta === 0) return
          const currentIndex = TAB_ORDER.indexOf(activeTab)
          const nextTab = TAB_ORDER[currentIndex + delta]
          if (nextTab) setActiveTab(nextTab)
        },
      }),
    [activeTab],
  )

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
      <View {...swipeResponder.panHandlers} style={styles.frame}>
        <Animated.View key={activeTab} entering={FadeIn.duration(180)} style={styles.stage}>
          {activeTab === 'explore' ? (
            <ExploreScreen
              items={state.items}
              sourceMode={state.sourceMode}
              onOpenCatalog={openCatalog}
              onOpenComponent={setSelectedComponent}
            />
          ) : null}

          {activeTab === 'catalog' ? (
            <CatalogScreen
              items={state.items}
              status={state.catalogStatus}
              sourceMode={state.sourceMode}
              filter={state.filter}
              onChangeFilter={state.setFilter}
              onRetry={() => {
                void state.loadCatalog()
              }}
              onSelectComponent={setSelectedComponent}
            />
          ) : null}

          {activeTab === 'community' ? (
            <CommunityScreen
              threads={state.threads}
              channels={state.channels}
              messages={state.messages}
              activeChannelId={state.activeChannelId}
              communityMode={state.communityMode}
              socketState={state.socketState}
              onSelectChannel={state.selectChannel}
              onOpenThreadDetail={state.openThreadDetail}
              onUpvoteThread={state.upvoteThread}
              onReplyThread={state.replyThread}
              onCreateThread={state.createThread}
              onSendMessage={state.sendMessage}
              onReconnect={state.reconnectChat}
              onInspectComponentSlug={inspectBySlug}
            />
          ) : null}

          {activeTab === 'account' ? (
            <AccountScreen
              apiBaseUrl={apiBaseUrl}
              user={state.user}
              isDemoSession={state.isDemoSession}
              signingIn={state.signingIn}
              authError={state.authError}
              onSignIn={state.signIn}
              onDemoSignIn={state.demoSignIn}
              onSignOut={state.signOut}
            />
          ) : null}
        </Animated.View>
      </View>

      <FloatingTabBar tabs={tabs} activeTab={activeTab} onSelect={setActiveTab} />

      <ComponentSheet
        item={selectedComponent}
        onClose={() => setSelectedComponent(null)}
        onOpenCommunity={() => setActiveTab('community')}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: LAYOUT.tabletMaxWidth,
  },
  stage: {
    flex: 1,
  },
})
