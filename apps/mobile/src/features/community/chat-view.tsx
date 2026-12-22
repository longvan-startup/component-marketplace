import { useState } from 'react'
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'

import type { MobileChatChannel, MobileChatMessage } from '../../data/community-fixtures'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable } from '../../ui/primitives'

interface ChatViewProps {
  channels: readonly MobileChatChannel[]
  activeChannelId: string
  messages: readonly MobileChatMessage[]
  onSelectChannel: (channelId: string) => void
  onSendMessage: (channelId: string, body: string) => void
  onInspectComponentSlug: (slug: string) => void
}

export function ChatView(props: ChatViewProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [draft, setDraft] = useState('')

  const activeChannel =
    props.channels.find((ch) => ch.id === props.activeChannelId) ?? props.channels[0]
  const channelMessages = props.messages.filter((msg) => msg.channelId === activeChannel?.id)
  const desc = activeChannel
    ? activeChannel.onlineCount !== undefined
      ? `${activeChannel.onlineCount} ${t('communityOnlineSuffix')} · ${activeChannel.description}`
      : activeChannel.description
    : null

  const handleSend = () => {
    if (!activeChannel || draft.trim().length === 0) return
    props.onSendMessage(activeChannel.id, draft)
    setDraft('')
  }

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.channelRow}
      >
        {props.channels.map((channel) => {
          const active = channel.id === activeChannel?.id
          return (
            <ScalePressable
              key={channel.id}
              onPress={() => props.onSelectChannel(channel.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.channelChip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.channelText,
                  { color: active ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {channel.displayName}
              </Text>
              {channel.unreadCount > 0 && !active ? (
                <View style={[styles.unreadBadge, { backgroundColor: palette.accent }]}>
                  <Text style={[styles.unreadText, { color: palette.accentForeground }]}>
                    {channel.unreadCount}
                  </Text>
                </View>
              ) : null}
            </ScalePressable>
          )
        })}
      </ScrollView>

      {desc ? (
        <Text style={[styles.description, { color: palette.mutedForeground }]}>{desc}</Text>
      ) : null}

      <View style={styles.messagesList}>
        {channelMessages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.bubble,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.author, { color: palette.foreground }]}>
              {msg.author.name}
              {msg.author.badge ? ` (${msg.author.badge.toUpperCase()})` : ''}
            </Text>
            <Text style={[styles.body, { color: palette.foreground }]}>{msg.body}</Text>
            {msg.linkedComponentSlug ? (
              <ScalePressable
                onPress={() => {
                  if (msg.linkedComponentSlug) props.onInspectComponentSlug(msg.linkedComponentSlug)
                }}
                accessibilityRole="button"
                style={[styles.linkedBtn, { backgroundColor: palette.primarySoft }]}
              >
                <Text style={[styles.linkedText, { color: palette.primary }]}>
                  {t('communityLinkedComponent')}: {msg.linkedComponentSlug}
                </Text>
              </ScalePressable>
            ) : null}
          </View>
        ))}
      </View>

      <View style={styles.composerRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={t('communityChatPlaceholder')}
          placeholderTextColor={palette.mutedForeground}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              color: palette.foreground,
            },
          ]}
        />
        <ScalePressable
          onPress={handleSend}
          accessibilityRole="button"
          accessibilityLabel={t('send')}
          style={[styles.sendBtn, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.sendText, { color: palette.primaryForeground }]}>{t('send')}</Text>
        </ScalePressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: SPACING.md },
  channelRow: { gap: SPACING.sm, paddingVertical: 2 },
  channelChip: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  channelText: { fontSize: 13, fontWeight: '700' },
  unreadBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: { fontSize: 10, fontWeight: '800' },
  description: { fontSize: 12, lineHeight: 18 },
  messagesList: { gap: SPACING.sm },
  bubble: { borderRadius: RADII.card, borderWidth: 1, padding: SPACING.md, gap: 6 },
  author: { fontSize: 13, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
  linkedBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  linkedText: { fontSize: 12, fontWeight: '700' },
  composerRow: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'center' },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.control,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  sendBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.control,
    justifyContent: 'center',
  },
  sendText: { fontSize: 13, fontWeight: '700' },
})
