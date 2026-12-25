/** Text field with its label and the hint or error line under it, like the web's Field. */
import { type ReactNode, type Ref, useState } from 'react'
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../typography/text'

export type FieldInput = React.ComponentRef<typeof TextInput>

interface TextFieldProps extends TextInputProps {
  label: string
  hint?: string
  error?: string
  ref?: Ref<FieldInput>
  /** sits over the right edge of the input */
  trailing?: ReactNode
}

export function TextField({ label, hint, error, trailing, style, ref, ...rest }: TextFieldProps) {
  const { palette } = useTheme()
  const [focused, setFocused] = useState(false)
  const edge = error ? palette.danger : focused ? palette.primary : palette.border
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
      {/* Android drops the text padding when the border of the input itself changes */}
      <View
        style={[
          styles.box,
          {
            backgroundColor: palette.surface,
            borderColor: edge,
            boxShadow: focused ? `0 0 0 1px ${edge}` : undefined,
          },
          rest.editable === false && styles.off,
        ]}
      >
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={palette.mutedForeground}
          cursorColor={palette.primary}
          selectionColor={alpha(palette.primary, 0.35)}
          {...rest}
          onFocus={(event) => {
            setFocused(true)
            rest.onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            rest.onBlur?.(event)
          }}
          style={[
            styles.input,
            { color: palette.foreground },
            trailing ? styles.withTrailing : null,
            style,
          ]}
        />
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={[styles.note, { color: palette.danger }]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.note, { color: palette.mutedForeground }]}>{hint}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  box: { height: 40, borderRadius: 10, borderWidth: 1 },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 0,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  withTrailing: { paddingRight: 44 },
  trailing: { position: 'absolute', top: 0, bottom: 0, right: 0 },
  off: { opacity: 0.6 },
  note: { fontSize: 12, lineHeight: 16 },
})
