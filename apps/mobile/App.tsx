import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useState } from 'react'
import { StyleSheet, useColorScheme, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { DEV_API_BASE_URL, resolveApiBaseUrl } from './src/api-base'
import { CrashGuard } from './src/features/status/crash-guard'
import { LocaleProvider } from './src/i18n/locale-context'
import { AppearanceProvider } from './src/shell/appearance/appearance-context'
import { AmbientProvider } from './src/shell/audio/ambient-context'
import { MobileShell } from './src/shell/mobile-shell'
import { loadPreferences, type Preferences, savePreference } from './src/shell/preferences-store'
import { ThemeProvider, useTheme } from './src/theme/theme-context'
import { getPalette } from './src/theme/tokens'
import { AppSplash } from './src/ui/splash/app-splash'

const apiBaseUrl = resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL ?? DEV_API_BASE_URL)

const saveTheme = (value: string) => savePreference('theme', value)
const saveLocale = (value: string) => savePreference('locale', value)

/** Lets the first screen finish its own setup before the cover opens. */
const SETTLE_MS = 120

function MobileRoot() {
  const { resolved } = useTheme()
  const [opening, setOpening] = useState(true)
  const opened = useCallback(() => setOpening(false), [])
  /* the launch screen draws its mark first, then the app is built behind it */
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const load = useCallback(() => setLoading(true), [])
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setReady(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      {loading ? (
        <CrashGuard>
          <MobileShell apiBaseUrl={apiBaseUrl} />
        </CrashGuard>
      ) : null}
      {opening ? <AppSplash ready={ready} onIdle={load} onDone={opened} /> : null}
    </>
  )
}

export default function App() {
  const scheme = useColorScheme()
  const [preferences, setPreferences] = useState<Preferences | null>(null)
  const [fontsReady, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  })
  useEffect(() => {
    void loadPreferences().then(setPreferences)
  }, [])

  /* a missing font falls back to the system one, it must not block the app */
  if (!preferences || (!fontsReady && !fontError)) {
    const { background } = getPalette(scheme === 'dark' ? 'dark' : 'light')
    return <View style={[styles.root, { backgroundColor: background }]} />
  }
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider initialPreference={preferences.theme} onChange={saveTheme}>
          <LocaleProvider initialLocale={preferences.locale} onChange={saveLocale}>
            <AmbientProvider initialEnabled={preferences.music} initialVolume={preferences.volume}>
              <AppearanceProvider>
                <MobileRoot />
              </AppearanceProvider>
            </AmbientProvider>
          </LocaleProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({ root: { flex: 1 } })
