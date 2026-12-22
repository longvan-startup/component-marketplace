import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import type { ChatSocketState } from '../../data/chat-realtime'
import type {
  ForumCategorySlug,
  MobileChatChannel,
  MobileChatMessage,
  MobileThread,
} from '../../data/community-fixtures'
import { useLocale } from '../../i18n/locale-context'
import { TAB_SPRING } from '../../motion/springs'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ChatView } from './chat-view'
import { CommunityHeader } from './community-header'
import { ForumList } from './forum-list'
import { NewThreadSheet } from './new-thread-sheet'
import { ThreadSheet } from './thread-sheet'

interface CommunityScreenProps {
  threads: readonly MobileThread[]
  channels: readonly MobileChatChannel[]
  messages: readonly MobileChatMessage[]
  activeChannelId: string
  communityMode: 'live' | 'demo'
  socketState: ChatSocketState
  onSelectChannel: (channelId: string) => void
  onOpenThreadDetail: (threadId: string) => void
  onUpvoteThread: (threadId: string) => void
  onReplyThread: (threadId: string, body: string) => void
  onCreateThread: (input: { title: string; body: string; categorySlug: ForumCategorySlug }) => void
  onSendMessage: (channelId: string, body: string) => void
  onReconnect: () => void
  onInspectComponentSlug: (slug: string) => void
}

export function CommunityScreen(props: CommunityScreenProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [mode, setMode] = useState<'forum' | 'chat'>('forum')
  const [category, setCategory] = useState<ForumCategorySlug | 'all'>('all')
  const [openThreadId, setOpenThreadId] = useState<string | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [segWidth, setSegWidth] = useState(0)

  const sliderX = useSharedValue(0)
  const slotWidth = segWidth > 0 ? (segWidth - 8) / 2 : 0

  useEffect(() => {
    if (slotWidth <= 0) return
    sliderX.value = withSpring(mode === 'forum' ? 0 : slotWidth, TAB_SPRING)
  }, [mode, sliderX, slotWidth])

  const sliderStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sliderX.value }],
  }))

  const activeThread = props.threads.find((item) => item.id === openThreadId) ?? null

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scrollContent}
    >
      <CommunityHeader
        mode={mode}
        communityMode={props.communityMode}
        socketState={props.socketState}
        onNewThread={() => setComposerOpen(true)}
        onReconnect={props.onReconnect}
      />

      <View
        onLayout={(event) => setSegWidth(event.nativeEvent.layout.width)}
        style={[styles.segmented, { backgroundColor: palette.muted, borderColor: palette.border }]}
      >
        {slotWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slider,
              { width: slotWidth, backgroundColor: palette.surface },
              sliderStyle,
            ]}
          />
        ) : null}
        {(['forum', 'chat'] as const).map((entry) => {
          const active = mode === entry
          return (
            <Pressable
              key={entry}
              onPress={() => setMode(entry)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.segButton}
            >
              <Text
                style={[
                  styles.segText,
                  { color: active ? palette.foreground : palette.mutedForeground },
                ]}
              >
                {entry === 'forum' ? t('communityForum') : t('communityChat')}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {mode === 'forum' ? (
        <ForumList
          threads={props.threads}
          category={category}
          onSelectCategory={setCategory}
          onUpvote={props.onUpvoteThread}
          onOpenThread={(thread) => {
            setOpenThreadId(thread.id)
            props.onOpenThreadDetail(thread.id)
          }}
          onOpenNewThread={() => setComposerOpen(true)}
          onInspectComponentSlug={props.onInspectComponentSlug}
        />
      ) : (
        <ChatView
          channels={props.channels}
          activeChannelId={props.activeChannelId}
          messages={props.messages}
          onSelectChannel={props.onSelectChannel}
          onSendMessage={props.onSendMessage}
          onInspectComponentSlug={props.onInspectComponentSlug}
        />
      )}

      <ThreadSheet
        thread={activeThread}
        onClose={() => setOpenThreadId(null)}
        onUpvote={props.onUpvoteThread}
        onReply={props.onReplyThread}
      />
      <NewThreadSheet
        visible={composerOpen}
        onClose={() => setComposerOpen(false)}
        onPublish={props.onCreateThread}
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: LAYOUT.tabBarClearance,
    gap: SPACING.md,
  },
  segmented: {
    height: LAYOUT.minTapTarget + 4,
    borderRadius: RADII.control,
    borderWidth: 1,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: RADII.control - 3 },
  segButton: {
    flex: 1,
    minHeight: LAYOUT.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: { fontSize: 13, fontWeight: '700' },
})
