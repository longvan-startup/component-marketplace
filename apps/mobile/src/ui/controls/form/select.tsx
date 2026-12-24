/** Drop-down field: shows the chosen option and opens the list in a small sheet. */
import { useState } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../icons'
import { Text } from '../../typography/text'

interface SelectOption {
  value: string
  label: string
}

export function Select({
  label,
  options,
  value,
  disabled = false,
  onChange,
}: {
  label: string
  options: readonly SelectOption[]
  value: string
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const { palette } = useTheme()
  const [open, setOpen] = useState(false)
  const current = options.find((option) => option.value === value)?.label ?? ''
  const edge = open ? palette.primary : palette.border
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: current }}
        accessibilityState={{ expanded: open, disabled }}
        style={[
          styles.input,
          {
            backgroundColor: palette.surface,
            borderColor: edge,
            boxShadow: open ? `0 0 0 1px ${edge}` : undefined,
          },
          disabled && styles.off,
        ]}
      >
        <Text style={[styles.value, { color: palette.foreground }]}>{current}</Text>
        <LuvaIcon name="chevron-down" color={palette.foreground} size={16} />
      </Pressable>
      {open ? (
        <Modal
          transparent
          statusBarTranslucent
          navigationBarTranslucent
          animationType="fade"
          onRequestClose={() => setOpen(false)}
        >
          <Pressable
            accessibilityElementsHidden
            importantForAccessibility="no"
            onPress={() => setOpen(false)}
            style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }]}
          />
          <View pointerEvents="box-none" style={styles.center}>
            <View
              accessibilityRole="menu"
              style={[
                styles.list,
                { backgroundColor: palette.surfaceElevated, borderColor: palette.border },
              ]}
            >
              {options.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: option.value === value }}
                  onPress={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  style={[
                    styles.option,
                    option.value === value && { backgroundColor: palette.primarySoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.value,
                      { color: option.value === value ? palette.primary : palette.foreground },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  input: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  /* the web's native select indents its text 4px more than an input */
  value: { fontSize: 16, lineHeight: 24, marginLeft: 4 },
  off: { opacity: 0.6 },
  center: { flex: 1, justifyContent: 'center', padding: 24 },
  list: { borderRadius: 16, borderWidth: 1, padding: 8 },
  option: { minHeight: 48, justifyContent: 'center', borderRadius: 10, paddingHorizontal: 14 },
})
