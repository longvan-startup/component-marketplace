/** The two buttons every text box of Community has: pictures and emoji. */
import { useState } from 'react'
import { Keyboard, Pressable, StyleSheet, View } from 'react-native'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { EmojiSheet } from '../emoji/emoji-sheet'
import { HubIcon } from '../parts/hub-icon'
import type { Pictures } from './use-pictures'

export function WritingTools({
  pictures,
  onEmoji,
}: {
  pictures: Pictures
  onEmoji: (char: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const [open, setOpen] = useState(false)
  return (
    <View style={styles.tools}>
      <Pressable
        onPress={pictures.pick}
        disabled={pictures.full}
        accessibilityRole="button"
        accessibilityLabel={m.addPicture}
        accessibilityState={{ disabled: pictures.full }}
        style={[styles.tool, pictures.full && styles.off]}
      >
        <HubIcon name="picture" color={palette.mutedForeground} size={21} />
      </Pressable>
      <Pressable
        onPress={() => {
          Keyboard.dismiss()
          setOpen(true)
        }}
        accessibilityRole="button"
        accessibilityLabel={m.addEmoji}
        style={styles.tool}
      >
        <HubIcon name="smile" color={palette.mutedForeground} size={21} />
      </Pressable>
      {open ? <EmojiSheet onPick={onEmoji} onClose={() => setOpen(false)} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row' },
  tool: { width: 38, height: 40, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.4 },
})
