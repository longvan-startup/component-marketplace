/** What the list is filtered by. Each one is its own chip and comes off on its own. */
import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../icons'
import { Text } from '../typography/text'

export interface ActiveFilter {
  name: string
  clear: () => void
}

export function ActiveFilters({
  filters,
  clearLabel,
}: {
  filters: readonly ActiveFilter[]
  clearLabel: string
}) {
  const { palette } = useTheme()
  if (filters.length === 0) return null
  return (
    <View style={styles.chips}>
      {filters.map(({ name, clear }) => (
        <Pressable
          key={name}
          onPress={clear}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`${clearLabel}: ${name}`}
          style={({ pressed }) => [
            styles.chip,
            { backgroundColor: palette.muted },
            pressed && styles.pressed,
          ]}
        >
          <Text numberOfLines={1} style={[styles.text, { color: palette.foreground }]}>
            {name}
          </Text>
          <LuvaIcon name="close" color={palette.mutedForeground} size={14} />
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 6 },
  chip: {
    height: 34,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 17,
    paddingLeft: 14,
    paddingRight: 11,
  },
  pressed: { opacity: 0.6 },
  text: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
