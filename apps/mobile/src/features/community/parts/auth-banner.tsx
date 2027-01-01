/** Asks a guest to sign in, shown after the API refuses a write. */
import { StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'

export function AuthBanner({
  message,
  onSignIn,
}: {
  message?: string
  /** for a sheet, which has to close first */
  onSignIn?: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = communityCopy[locale]
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          borderColor: alpha(palette.primary, 0.35),
          backgroundColor: alpha(palette.primary, 0.1),
        },
      ]}
    >
      <Text style={[styles.text, { color: palette.foreground }]}>
        {message ?? m.signInToInteract}
      </Text>
      <Button
        size="sm"
        label={m.signInAction}
        onPress={onSignIn ?? (() => nav.open({ name: 'login' }))}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: { flexShrink: 1, fontSize: 14, lineHeight: 20 },
})
