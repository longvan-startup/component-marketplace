import { StatusBar } from 'expo-status-bar'

import { DEV_API_BASE_URL, resolveApiBaseUrl } from './src/api-base'
import { LocaleProvider } from './src/i18n/locale-context'
import { MobileShell } from './src/shell/mobile-shell'
import { ThemeProvider, useTheme } from './src/theme/theme-context'

const apiBaseUrl = resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL ?? DEV_API_BASE_URL)

function MobileRoot() {
  const { resolved } = useTheme()
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <MobileShell apiBaseUrl={apiBaseUrl} />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider initialLocale="vi">
        <MobileRoot />
      </LocaleProvider>
    </ThemeProvider>
  )
}
