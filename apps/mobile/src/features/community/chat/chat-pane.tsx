/** The chat room: welcome block, messages that follow the newest one, and the composer. */
import { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeInDown } from 'react-native-reanimated'
import { isFollowUp } from '../../../data/community/chat/chat-messages'
import type { ChatMessage } from '../../../data/community/types'
import { communityChat } from '../../../i18n/community/chat'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { AuthBanner } from '../parts/auth-banner'
import type { Hub } from '../state/use-hub'
import { ChatComposer } from './chat-composer'
import { ChatRow } from './chat-row'
import { Welcome } from './chat-welcome'

const ARRIVE = FadeInDown.duration(260)
  .easing(Easing.out(Easing.back(1.6)))
  .withInitialValues({ transform: [{ translateY: 10 }] })

export function ChatPane({ hub }: { hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const chatCopy = communityChat[locale]
  const { chat, group, messages } = hub
  const list = useRef<FlatList<ChatMessage>>(null)
  const count = messages.length
  /* only messages that arrive while the room is open animate in */
  const known = useRef<number | null>(null)
  const arrivedFrom = known.current ?? count
  useEffect(() => {
    if (chat.channel) known.current = count
  }, [count, chat.channel])

  if (!chat.channel) {
    return (
      <View style={styles.wait}>
        <Text style={[styles.lead, { color: palette.mutedForeground }]}>
          {chat.loadFailed ? m.loadError : m.loading}
        </Text>
      </View>
    )
  }
  const roomSlug = chat.channel.slug
  const room = `#${group ? m.hub.compChannels.chat : (m.hub.channelNames[roomSlug] ?? roomSlug)}`
  return (
    <View style={styles.pane}>
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(message) => message.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => {
          if (count > 0) list.current?.scrollToEnd({ animated: false })
        }}
        ListHeaderComponent={<Welcome hub={hub} room={room} />}
        ListEmptyComponent={
          group ? (
            <Text
              style={[
                styles.empty,
                {
                  color: palette.mutedForeground,
                  borderColor: alpha(palette.border, 0.8),
                  backgroundColor: alpha(palette.surface, 0.6),
                },
              ]}
            >
              {m.hub.emptyCompChat(group.name)}
            </Text>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={index >= arrivedFrom ? ARRIVE : undefined}>
            <ChatRow message={item} compact={isFollowUp(messages[index - 1], item)} />
          </Animated.View>
        )}
      />
      {chat.authPrompt ? (
        <View style={styles.banner}>
          <AuthBanner message={chatCopy.signInToChat} />
        </View>
      ) : null}
      {chat.notice ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.notice,
            {
              color: palette.mutedForeground,
              borderTopColor: alpha(palette.border, 0.6),
              backgroundColor: alpha(palette.muted, 0.45),
            },
          ]}
        >
          {chatCopy.autoReply}
        </Text>
      ) : null}
      <ChatComposer room={room} onSend={(draft) => chat.send(draft, group?.slug)} />
    </View>
  )
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  list: { paddingHorizontal: 12, paddingVertical: 16 },
  lead: { marginTop: 4, fontSize: 14, lineHeight: 24 },
  empty: {
    marginTop: 12,
    overflow: 'hidden',
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: 16,
    paddingVertical: 24,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  banner: { paddingHorizontal: 12, paddingBottom: 8 },
  notice: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    fontSize: 11,
    lineHeight: 16,
  },
})
