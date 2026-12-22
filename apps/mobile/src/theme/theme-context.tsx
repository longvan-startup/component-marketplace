import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'

import {
  getPalette,
  type MobilePalette,
  type ResolvedTheme,
  resolveTheme,
  type ThemePreference,
} from './tokens'

interface ThemeContextValue {
  preference: ThemePreference
  resolved: ResolvedTheme
  palette: MobilePalette
  setPreference: (next: ThemePreference) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme()
  const [preference, setPreference] = useState<ThemePreference>('system')

  const value = useMemo<ThemeContextValue>(() => {
    const resolved = resolveTheme(preference, systemScheme)
    return {
      preference,
      resolved,
      palette: getPalette(resolved),
      setPreference,
    }
  }, [preference, systemScheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return ctx
}
