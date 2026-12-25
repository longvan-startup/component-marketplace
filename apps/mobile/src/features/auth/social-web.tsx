/** The provider's own sign-in page over the app, until it returns to the site. */
import { useRef } from 'react'
import { Modal, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview'

import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'
import { WEB_BASE_URL } from '../../web-url'

export function SocialWeb({
  url,
  onFinish,
}: {
  url: string
  onFinish: (result: 'done' | 'failed' | 'closed') => void
}) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const insets = useSafeAreaInsets()
  const finished = useRef(false)
  const finish = (result: 'done' | 'failed' | 'closed') => {
    if (finished.current) return
    finished.current = true
    onFinish(result)
  }
  /** True when the site took over, which ends the sign-in either way. */
  const returned = (next: string) => {
    if (!next.startsWith(WEB_BASE_URL) || next.startsWith(`${WEB_BASE_URL}/api/`)) return false
    finish(next.includes('/login') ? 'failed' : 'done')
    return true
  }
  return (
    <Modal animationType="slide" onRequestClose={() => finish('closed')}>
      <View style={[styles.page, { backgroundColor: palette.surface, paddingTop: insets.top }]}>
        <ScalePressable
          onPress={() => finish('closed')}
          accessibilityRole="button"
          accessibilityLabel={t('pageBack')}
          style={styles.close}
        >
          <LuvaIcon name="close" color={palette.foreground} size={20} />
        </ScalePressable>
        <WebView
          source={{ uri: url }}
          sharedCookiesEnabled
          onShouldStartLoadWithRequest={(request) => !returned(request.url)}
          onNavigationStateChange={(state) => {
            returned(state.url)
          }}
        />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
})
