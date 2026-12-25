import { StyleSheet, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useTheme } from '../../theme/theme-context'
import { StatusBanner } from '../../ui/controls/status-banner'
import { useHeaderHeight } from '../../ui/header/top-bar'
import { useSession } from './session-context'

/** Says so under the header when signing out did not go through. */
export function SessionFeedback() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const { signOutFailed } = useSession()
  const top = useHeaderHeight()
  if (!signOutFailed) return null
  return (
    <View
      pointerEvents="none"
      style={[styles.layer, { top: top + 16, backgroundColor: palette.background }]}
    >
      <StatusBanner variant="error">{layoutCopy[locale].signOutFailed}</StatusBanner>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 16, right: 16, zIndex: 44, elevation: 44, borderRadius: 16 },
})
