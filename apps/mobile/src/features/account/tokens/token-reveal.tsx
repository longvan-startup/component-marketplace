/** Shows a new token in full, once. The parent drops it when the user says they saved it. */
import { StyleSheet, View } from 'react-native'

import { tokens } from '../../../i18n/account/tokens'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { useCopy } from '../../../ui/controls/copy-button'
import { TextField } from '../../../ui/controls/form/field'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

export function TokenReveal({ token, onDone }: { token: string; onDone: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = tokens[locale]
  const [status, copy] = useCopy()
  const label = { idle: m.copy, copied: m.copied, failed: m.copyFailed }[status]
  return (
    <View style={styles.block}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {m.createdTitle}
      </Text>
      <StatusBanner variant="success">{m.createdNote}</StatusBanner>
      <TextField
        label={m.tokenLabel}
        value={token}
        readOnly
        selectTextOnFocus
        style={styles.token}
      />
      <View style={styles.row}>
        <Button
          variant="secondary"
          label={label}
          onPress={() => void copy(token)}
          style={styles.tall}
        />
        <Button label={m.saved} onPress={onDone} style={styles.tall} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  block: { gap: 12 },
  title: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  token: { fontFamily: MONO, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tall: { height: 44 },
})
