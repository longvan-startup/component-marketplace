'use client'

/**
 * Runtime stage theme provider shared across all /[lang]/runtime/* pages.
 * Reads `?theme=light|dark` on initial load and updates live when DemoBench
 * sends a `theme` message across the sandboxed iframe bridge.
 */
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import { type DemoTheme, parseDemoMessage } from './demo-bridge'

const RuntimeThemeContext = createContext<DemoTheme>('dark')

/** Returns the active stage theme (`'light' | 'dark'`) for the running demo. */
export function useRuntimeTheme(): DemoTheme {
  return useContext(RuntimeThemeContext)
}

export function RuntimeThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<DemoTheme>('dark')

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('theme')
    if (param === 'light' || param === 'dark') {
      setTheme(param)
      document.documentElement.dataset.theme = param
    }
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'theme') return
      setTheme(msg.theme)
      document.documentElement.dataset.theme = msg.theme
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <RuntimeThemeContext.Provider value={theme}>
      <div data-stage-theme={theme} className="min-h-screen w-full">
        {children}
      </div>
    </RuntimeThemeContext.Provider>
  )
}
