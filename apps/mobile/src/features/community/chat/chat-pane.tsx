/** The chat room: messages that follow the newest one, and the message box. */
import { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeInDown } from 'react-native-reanimated'

import { isFollowUp } from '../../../data/community/chat/chat-messages'
import type { ChatMessage } from '../../../data/community/types'
import { communityChat } from '../../../i18n/community/chat'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubHead } from '../hub/hub-head'
import { AuthBanner } from '../parts/auth-banner'
import type { Hub } from '../state/use-hub'
import { ChatComposer } from './chat-composer'
import { ChatRow } from './chat-row'

const ARRIVE = FadeInDown.duration(260)
  .easing(Easing.out(Easing.back(1.6)))
  .withInitialValues({ transform: [{ translateY: 10 }] })

export function ChatPane({ hub, topInset }: { hub: Hub; topInset: number }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const copy = communityChat[locale]
  const { chat, group, messages } = hub
  const list = useRef<FlatList<ChatMessage>>(null)
  const count = messages.length
  /* only messages that arrive while the room is open animate in */
  const known = useRef<number | null>(null)
  const arrivedFrom = known.current ?? count
  useEffect(() => {
    if (chat.channel) known.current = count
  }, [count, chat.channel])

  const note = !chat.channel
    ? chat.loadFailed
      ? m.loadError
      : m.loading
    : chat.loadFailed
      ? m.loadError
      : copy.empty
  return (
    <View style={[styles.pane, { paddingTop: topInset + 8 }]}>
      <View style={styles.head}>
        <HubHead hub={hub} />
      </View>
      <FlatList
        ref={list}
        data={chat.channel ? messages : []}
        keyExtractor={(message) => message.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => {
          if (count > 0) list.current?.scrollToEnd({ animated: false })
        }}
        ListEmptyComponent={
          <Text style={[styles.note, { color: palette.mutedForeground }]}>{note}</Text>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={index >= arrivedFrom ? ARRIVE : undefined}>
            <ChatRow
              message={item}
              compact={isFollowUp(messages[index - 1], item)}
              inGroup={group !== null}
              onTurnIntoPost={(body) => hub.setCompose({ body, component: group?.slug })}
            />
          </Animated.View>
        )}
      />
      {chat.channel ? (
        <>
          {chat.authPrompt ? (
            <View style={styles.under}>
              <AuthBanner message={copy.signInToChat} />
            </View>
          ) : null}
          {chat.notice ? (
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.under, styles.preview, { color: palette.mutedForeground }]}
            >
              {copy.previewOnly}
            </Text>
          ) : null}
          <ChatComposer
            key={group?.slug ?? 'room'}
            name={hub.title}
            onSend={(draft, attachments) => chat.send(draft, attachments, group?.slug)}
          />
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  head: { paddingHorizontal: 16 },
  list: { paddingHorizontal: 16, paddingVertical: 16 },
  note: { paddingVertical: 48, textAlign: 'center', fontSize: 15, lineHeight: 22 },
  under: { paddingHorizontal: 16, paddingBottom: 8 },
  preview: { fontSize: 13, lineHeight: 20 },
})
