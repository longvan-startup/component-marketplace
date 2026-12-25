/** Second step of a risky action: the question, then confirm or cancel. */
import { StyleSheet, View } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { Text } from '../../ui/typography/text'

export function ConfirmButtons({
  question,
  confirm,
  cancel,
  busy,
  disabled = false,
  onConfirm,
  onCancel,
}: {
  question: string
  confirm: string
  cancel: string
  busy: boolean
  disabled?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const { palette } = useTheme()
  return (
    <View style={styles.block}>
      <Text style={[styles.question, { color: palette.foreground }]}>{question}</Text>
      <View style={styles.row}>
        <Button
          variant="danger"
          label={confirm}
          loading={busy}
          disabled={disabled}
          onPress={onConfirm}
          style={styles.tall}
        />
        <Button
          variant="secondary"
          label={cancel}
          disabled={busy || disabled}
          onPress={onCancel}
          style={styles.tall}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  block: { alignItems: 'flex-start', gap: 12 },
  question: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tall: { height: 44 },
})
