/** Text input without a label line: search bars and the message forms. */
import { type Ref, useState } from 'react'
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from './hub-icon'

interface TextBoxProps extends Omit<TextInputProps, 'style' | 'accessibilityLabel'> {
  /** read by screen readers */
  label: string
  height?: number
  radius?: number
  fontSize?: number
  mono?: boolean
  search?: boolean
  /** height of a text area */
  minHeight?: number
  /** inner space and line pitch of a text area */
  pad?: number
  leading?: number
  fill?: string
  /** the focus ring around the box */
  ring?: boolean
  ref?: Ref<React.ComponentRef<typeof TextInput>>
}

export function TextBox(props: TextBoxProps) {
  const {
    label,
    height = 40,
    radius = 12,
    fontSize = 14,
    mono,
    search,
    minHeight,
    pad = 12,
    leading = 20,
    fill,
    ring = true,
    ref,
  } = props
  const { palette } = useTheme()
  const [focused, setFocused] = useState(false)
  const multiline = minHeight !== undefined
  const area = { paddingHorizontal: pad, paddingVertical: pad, lineHeight: leading }
  return (
    /* Android drops the text padding when the border of the input itself changes */
    <View
      style={[
        styles.box,
        multiline ? { minHeight } : { height },
        {
          borderRadius: radius,
          backgroundColor: fill ?? palette.surface,
          borderColor: focused ? alpha(palette.primary, 0.5) : alpha(palette.border, 0.8),
          boxShadow: focused && ring ? `0 0 0 2px ${palette.primary}` : undefined,
        },
      ]}
    >
      {search ? (
        <View pointerEvents="none" style={styles.icon}>
          <HubIcon name="search" color={palette.mutedForeground} size={15} />
        </View>
      ) : null}
      {/* the native hint of a text area ignores its line height */}
      {multiline && !props.value ? (
        <Text
          pointerEvents="none"
          style={[styles.hint, area, { fontSize, color: palette.mutedForeground }]}
        >
          {props.placeholder}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={palette.mutedForeground}
        cursorColor={palette.primary}
        selectionColor={alpha(palette.primary, 0.35)}
        {...props}
        placeholder={multiline ? undefined : props.placeholder}
        ref={ref}
        accessibilityLabel={label}
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          { fontSize, color: palette.foreground },
          mono && styles.mono,
          search && styles.withIcon,
          multiline && [styles.area, area],
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', borderWidth: 1 },
  icon: { position: 'absolute', left: 13, top: 0, bottom: 0, justifyContent: 'center' },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 0,
    fontFamily: 'Inter_400Regular',
  },
  mono: { fontFamily: MONO },
  withIcon: { paddingLeft: 38 },
  area: { textAlignVertical: 'top' },
  hint: { position: 'absolute', left: 0, right: 0, top: 0 },
})
