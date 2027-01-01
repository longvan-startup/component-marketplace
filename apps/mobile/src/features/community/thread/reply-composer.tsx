/** The reply form under a thread. */
import { Pressable, StyleSheet, View } from 'react-native'

import type { ForumReply } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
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
    <View style={styles.form}>
      {target ? (
        <View style={styles.target}>
          <Text numberOfLines={1} style={[styles.text, { color: palette.mutedForeground }]}>
            {m.replyingTo(target.author?.name ?? m.deletedAuthor)}
          </Text>
          <Pressable onPress={onCancelTarget} hitSlop={10} accessibilityRole="button">
            <Text style={[styles.cancel, { color: palette.primary }]}>{m.cancel}</Text>
          </Pressable>
        </View>
      ) : null}
      <TextBox
        minHeight={84}
        fontSize={15}
        label={m.replyPlaceholder}
        placeholder={m.replyPlaceholder}
        value={value}
        onChangeText={onChange}
      />
      <Button
        size="sm"
        label={m.postReply}
        disabled={value.trim() === ''}
        onPress={onSubmit}
        style={styles.submit}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: 10 },
  target: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  text: { flexShrink: 1, fontSize: 14, lineHeight: 20 },
  cancel: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  submit: { alignSelf: 'flex-end' },
})
