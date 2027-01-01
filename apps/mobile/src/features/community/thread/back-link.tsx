/** Quiet way back, over a post or a group. */
import { Pressable, StyleSheet } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'

export function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { palette } = useTheme()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.link}>
      <HubIcon name="chevron-left" color={palette.mutedForeground} size={16} />
      <Text style={[styles.text, { color: palette.mutedForeground }]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: -4,
  },
  text: { fontSize: 14, lineHeight: 20 },
})
