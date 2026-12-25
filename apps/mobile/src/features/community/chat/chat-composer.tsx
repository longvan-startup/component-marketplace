/** The message box docked under the chat. */
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import { communityChat } from '../../../i18n/community/chat'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { ScalePressable } from '../../../ui/primitives'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { HubIcon } from '../parts/hub-icon'

const MAX_LENGTH = 2000

export function ChatComposer({
  room,
  onSend,
}: {
  room: string
  onSend: (draft: string) => Promise<boolean>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityChat[locale]
  const keyboard = useKeyboardHeight()
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)
  const empty = draft.trim().length === 0
  const send = async () => {
    if (await onSend(draft)) setDraft('')
  }
  return (
    <View
      style={[
        styles.dock,
        {
          /* the tab bar floats here until the keyboard covers it */
          paddingBottom: keyboard > 0 ? keyboard + 14 : LAYOUT.tabBarClearance - 20,
          borderTopColor: alpha(palette.border, 0.8),
          backgroundColor: alpha(palette.surface, 0.65),
          boxShadow: `0 -10px 24px -20px ${alpha(BLACK, 0.4)}`,
        },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: palette.background,
            borderColor: focused ? alpha(palette.primary, 0.6) : alpha(palette.border, 0.85),
            boxShadow: focused
              ? `0 0 0 2px ${alpha(palette.primary, 0.35)}`
              : `0 1px 2px ${alpha(BLACK, 0.05)}`,
          },
        ]}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          maxLength={MAX_LENGTH}
          placeholder={m.placeholder(room)}
          accessibilityLabel={m.placeholder(room)}
          placeholderTextColor={palette.mutedForeground}
          cursorColor={palette.primary}
          selectionColor={alpha(palette.primary, 0.35)}
          returnKeyType="send"
          submitBehavior="submit"
          onSubmitEditing={() => void send()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: palette.foreground }]}
        />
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
  )
}

const styles = StyleSheet.create({
  dock: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 14 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  send: { height: 36, justifyContent: 'center', borderRadius: 8, paddingHorizontal: 12 },
  off: { opacity: 0.45 },
})
