/** One question of a filter sheet, its answers as plain words. Only the chosen one is filled. */
import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'

export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  const { palette } = useTheme()
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <Text style={[styles.label, { color: palette.mutedForeground }]}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const on = option.id === value
          return (
            <Pressable
              key={option.id}
              onPress={() => onChange(option.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={({ pressed }) => [
                styles.option,
                (on || pressed) && { backgroundColor: palette.muted },
              ]}
            >
              <Text
                style={[
                  styles.text,
                  on
                    ? [styles.on, { color: palette.foreground }]
                    : { color: palette.mutedForeground },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: 4 },
  label: { fontSize: 13, lineHeight: 20 },
  /* the words, not their boxes, line up with the label */
  options: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -12 },
  option: { minHeight: 44, justifyContent: 'center', borderRadius: 12, paddingHorizontal: 12 },
  text: { fontSize: 15, lineHeight: 22 },
  on: { fontWeight: '600' },
})
