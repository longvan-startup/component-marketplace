/** The message box docked under the chat. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import { communityChat } from '../../../i18n/community/chat'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { ScalePressable } from '../../../ui/primitives'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { PictureStrip } from '../media/picture-strip'
import { useCaret } from '../media/use-caret'
import { usePictures } from '../media/use-pictures'
import { WritingTools } from '../media/writing-tools'
import { HubIcon } from '../parts/hub-icon'

const MAX_LENGTH = 2000

export function ChatComposer({
  name,
  onSend,
}: {
  /** the group or channel the message goes to */
  name: string
  onSend: (draft: string, attachments: CommunityAttachment[]) => Promise<boolean>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityChat[locale]
  const keyboard = useKeyboardHeight()
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)
  const pictures = usePictures()
  const caret = useCaret(draft, setDraft, MAX_LENGTH)
  const empty = pictures.sending || (draft.trim().length === 0 && pictures.attachments.length === 0)
  const send = async () => {
    if (empty || !(await onSend(draft, pictures.attachments))) return
    setDraft('')
    pictures.clear()
  }
  return (
    <View
      style={[
        styles.dock,
        {
          /* the tab bar floats here until the keyboard covers it */
          paddingBottom: keyboard > 0 ? keyboard + 14 : LAYOUT.tabBarClearance - 20,
        },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: palette.background,
            borderColor: focused ? alpha(palette.primary, 0.6) : alpha(palette.border, 0.85),
            boxShadow: focused ? `0 0 0 2px ${alpha(palette.primary, 0.35)}` : undefined,
          },
        ]}
      >
        <PictureStrip pictures={pictures} />
        <View style={styles.line}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            maxLength={MAX_LENGTH}
            placeholder={m.placeholder(name)}
            accessibilityLabel={m.placeholder(name)}
            placeholderTextColor={palette.mutedForeground}
            cursorColor={palette.primary}
            selectionColor={alpha(palette.primary, 0.35)}
            returnKeyType="send"
            submitBehavior="submit"
            onSelectionChange={caret.onSelectionChange}
            onSubmitEditing={() => void send()}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[styles.input, { color: palette.foreground }]}
          />
          <WritingTools pictures={pictures} onEmoji={caret.insert} />
          <ScalePressable
            onPress={() => void send()}
            disabled={empty}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={m.send}
            accessibilityState={{ disabled: empty }}
            style={[styles.send, { backgroundColor: palette.primary }, empty && styles.off]}
          >
            <HubIcon name="send" color={palette.primaryForeground} size={14} />
          </ScalePressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: 16, paddingTop: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  box: {
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    height: 36,
    padding: 0,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  send: { height: 36, justifyContent: 'center', borderRadius: 8, paddingHorizontal: 12 },
  off: { opacity: 0.45 },
})
