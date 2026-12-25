/** The input line of the search dialog, with its clear and close buttons. */
import type { ComponentRef, RefObject } from 'react'
import { StyleSheet, TextInput } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'
import { Text } from '../../ui/typography/text'

export function SearchField({
  input,
  value,
  onChange,
  onSubmit,
  onClose,
}: {
  input: RefObject<ComponentRef<typeof TextInput> | null>
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onClose: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  return (
    <>
      <LuvaIcon name="search" color={palette.mutedForeground} size={18} />
      <TextInput
        ref={input}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={m.search.inputPlaceholder}
        placeholderTextColor={palette.mutedForeground}
        accessibilityLabel={m.searchComponents}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        cursorColor={palette.primary}
        selectionColor={alpha(palette.primary, 0.35)}
        style={[styles.input, { color: palette.foreground }]}
      />
      {value ? (
        <ScalePressable
          onPress={() => {
            onChange('')
            input.current?.focus()
          }}
          accessibilityRole="button"
          style={[styles.clear, { borderColor: palette.border }]}
        >
          <Text style={[styles.clearText, { color: palette.mutedForeground }]}>
            {m.search.clear}
          </Text>
        </ScalePressable>
      ) : null}
      <ScalePressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={m.closeSearch}
        style={styles.close}
      >
        <LuvaIcon name="close" color={palette.foreground} size={20} />
      </ScalePressable>
    </>
  )
}

const styles = StyleSheet.create({
  input: { flex: 1, height: 44, padding: 0, fontSize: 16, fontFamily: 'Inter_400Regular' },
  clear: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  clearText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
})
