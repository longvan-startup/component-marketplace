/** The way back above the title of a reading page. */
import { Pressable, StyleSheet } from 'react-native'

import { useLocale } from '../../../i18n/locale-context'
import { statusCopy } from '../../../i18n/shell/status'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../../ui/icons'
import { Text } from '../../../ui/typography/text'

export function BackLink({ onPress }: { onPress: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <LuvaIcon name="chevron-left" color={palette.mutedForeground} size={16} />
      <Text style={[styles.text, { color: palette.mutedForeground }]}>
        {statusCopy[locale].back}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: {
    minHeight: 44,
    marginTop: -12,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  text: { fontSize: 14, lineHeight: 20 },
})
