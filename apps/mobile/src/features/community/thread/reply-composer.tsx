/** The reply form under a thread. */
import { Pressable, StyleSheet, View } from 'react-native'

import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { TextBox } from '../parts/text-box'

export function ReplyComposer({
  value,
  target,
  onChange,
  onCancelTarget,
  onSubmit,
}: {
  value: string
  /** the reply being answered, or the thread itself */
  target: ForumReply | null
  onChange: (value: string) => void
  onCancelTarget: () => void
  onSubmit: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  return (
    <View
      style={[
        styles.form,
        { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
      ]}
    >
      {target ? (
        <View style={[styles.target, { backgroundColor: alpha(palette.muted, 0.6) }]}>
          <Text numberOfLines={1} style={[styles.text, { color: palette.mutedForeground }]}>
            {m.replyingTo(target.author?.name ?? m.deletedAuthor)}
          </Text>
          <Pressable onPress={onCancelTarget} hitSlop={10} accessibilityRole="button">
            <Text style={[styles.cancel, { color: palette.primary }]}>{m.cancelReply}</Text>
          </Pressable>
        </View>
      ) : null}
      <TextBox
        minHeight={84}
        fill={palette.background}
        label={m.replyPlaceholder}
        placeholder={m.replyPlaceholder}
        value={value}
        onChangeText={onChange}
      />
      <Button size="sm" label={m.postReply} onPress={onSubmit} style={styles.submit} />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: 12, borderRadius: 16, borderWidth: 1, padding: 16 },
  target: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: { flexShrink: 1, fontSize: 12, lineHeight: 16 },
  cancel: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  submit: { alignSelf: 'flex-end' },
})
