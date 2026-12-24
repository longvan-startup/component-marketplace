/** Catches a screen that throws while drawing and offers a way back. */
import { Component, type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { statusCopy } from '../../i18n/shell/status'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { Text } from '../../ui/typography/text'
import { BrokenStack } from './broken-stack'
import { StatusScreen } from './status-screen'

function ErrorPage({ onRetry, onHome }: { onRetry: () => void; onHome: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = statusCopy[locale]
  /* the blocks stand up while the retry button is held */
  const [steady, setSteady] = useState(false)
  return (
    <StatusScreen onHome={onHome}>
      <View style={styles.page}>
        <BrokenStack steady={steady} />
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.errorTitle}
        </Text>
        <Text style={[styles.body, { color: palette.mutedForeground }]}>{m.errorBody}</Text>
        <View style={styles.actions}>
          <Button
            size="lg"
            label={m.retry}
            onPress={onRetry}
            onPressIn={() => setSteady(true)}
            onPressOut={() => setSteady(false)}
          />
          <Button size="lg" variant="secondary" label={m.backHome} onPress={onHome} />
        </View>
      </View>
    </StatusScreen>
  )
}

interface CrashGuardProps {
  /** runs before the screens are drawn again from the start */
  onHome?: () => void
  children: ReactNode
}

export class CrashGuard extends Component<CrashGuardProps, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  retry = () => this.setState({ failed: false })

  goHome = () => {
    this.props.onHome?.()
    this.retry()
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return <ErrorPage onRetry={this.retry} onHome={this.goHome} />
  }
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 448, alignItems: 'center', gap: 20 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.75 },
  body: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
})
