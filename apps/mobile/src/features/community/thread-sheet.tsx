import { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

import type { MobileThread } from '../../data/community-fixtures'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { BottomSheet } from '../../ui/bottom-sheet'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'

interface ThreadSheetProps {
  thread: MobileThread | null
  onClose: () => void
  onUpvote: (threadId: string) => void
  onReply: (threadId: string, body: string) => void
}

export function ThreadSheet({ thread, onClose, onUpvote, onReply }: ThreadSheetProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!thread) return null

  const handleSubmit = () => {
    if (draft.trim().length < 6) {
      setError(t('communityValidationShort'))
      return
    }
    onReply(thread.id, draft)
    setDraft('')
    setError(null)
  }

  return (
    <BottomSheet
      visible={thread !== null}
      title={thread.title}
      dragHint={t('sheetDragHint')}
      closeLabel={t('close')}
      onClose={onClose}
    >
      <View style={styles.metaRow}>
        <Text style={[styles.author, { color: palette.mutedForeground }]}>
          {thread.author.name}
        </Text>
        <ScalePressable
          onPress={() => onUpvote(thread.id)}
          accessibilityRole="button"
          style={[
            styles.voteBtn,
            {
              backgroundColor: thread.viewerUpvoted ? palette.primarySoft : palette.muted,
            },
          ]}
        >
          <LuvaIcon
            name="upvote"
            color={thread.viewerUpvoted ? palette.primary : palette.foreground}
            size={14}
          />
          <Text
            style={[
              styles.voteText,
              { color: thread.viewerUpvoted ? palette.primary : palette.foreground },
            ]}
          >
            {thread.upvoteCount}
          </Text>
        </ScalePressable>
      </View>

      <Text style={[styles.body, { color: palette.foreground }]}>{thread.body}</Text>

      <View style={styles.repliesSection}>
        <Text style={[styles.repliesTitle, { color: palette.foreground }]}>
          {thread.replies.length} {t('communityRepliesLabel')}
        </Text>
        {thread.replies.map((reply) => (
          <View
            key={reply.id}
            style={[
              styles.replyCard,
              {
                backgroundColor: reply.isAccepted ? palette.accentSoft : palette.muted,
                borderColor: reply.isAccepted ? palette.accent : palette.border,
              },
            ]}
          >
            <View style={styles.replyHeader}>
              <Text style={[styles.replyAuthor, { color: palette.foreground }]}>
                {reply.author.name}
              </Text>
              {reply.isAccepted ? (
                <Text style={[styles.acceptedText, { color: palette.accent }]}>
                  {t('communitySolved')}
                </Text>
              ) : null}
            </View>
            <Text style={[styles.replyBody, { color: palette.foreground }]}>{reply.body}</Text>
          </View>
        ))}
      </View>

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={(value) => {
            setDraft(value)
            if (error) setError(null)
          }}
          placeholder={t('communityReplyPlaceholder')}
          placeholderTextColor={palette.mutedForeground}
          multiline
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: error ? palette.danger : palette.border,
              color: palette.foreground,
            },
          ]}
        />
        {error ? <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text> : null}
        <ScalePressable
          onPress={handleSubmit}
          accessibilityRole="button"
          accessibilityLabel={t('send')}
          style={[styles.sendBtn, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.sendText, { color: palette.primaryForeground }]}>{t('send')}</Text>
        </ScalePressable>
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  author: { fontSize: 13, fontWeight: '600' },
  voteBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  voteText: { fontSize: 13, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 22 },
  repliesSection: { gap: SPACING.sm },
  repliesTitle: { fontSize: 14, fontWeight: '700' },
  replyCard: { borderRadius: RADII.control, borderWidth: 1, padding: SPACING.md, gap: 6 },
  replyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  replyAuthor: { fontSize: 12, fontWeight: '700' },
  acceptedText: { fontSize: 11, fontWeight: '700' },
  replyBody: { fontSize: 13, lineHeight: 20 },
  composer: { gap: SPACING.sm },
  input: {
    minHeight: 76,
    borderRadius: RADII.control,
    borderWidth: 1,
    padding: SPACING.md,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  errorText: { fontSize: 12, fontWeight: '600' },
  sendBtn: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { fontSize: 14, fontWeight: '700' },
})
