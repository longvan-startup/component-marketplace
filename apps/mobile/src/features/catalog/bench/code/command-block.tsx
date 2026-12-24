/** A command to paste in a terminal: copy button above the code. */
import { StyleSheet, View } from 'react-native'

import { CopyButton } from '../../../../ui/controls/copy-button'
import { CodeBlock } from './code-parts'

export function CommandBlock({
  label,
  value,
  muted = false,
}: {
  label: string
  value: string
  /** grey text, as inside the reading pages */
  muted?: boolean
}) {
  return (
    <View style={styles.command}>
      <View style={styles.end}>
        <CopyButton label={label} value={value} muted={muted} />
      </View>
      <CodeBlock code={value} muted={muted} />
    </View>
  )
}

const styles = StyleSheet.create({
  command: { marginTop: 12, gap: 8 },
  end: { flexDirection: 'row', justifyContent: 'flex-end' },
})
