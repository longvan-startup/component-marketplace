/** Theme and language switches with their full-screen transitions. */
import { makeImageFromView, type SkImage } from '@shopify/react-native-skia'
import {
  type Component,
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'
import { StyleSheet, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'

import type { Locale } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import type { ResolvedTheme } from '../../theme/tokens'
import { LanguageVeil } from './language-veil'
import { ThemeCascade } from './theme-cascade'

interface Point {
  x: number
  y: number
}
interface Appearance {
  /** `origin` is where the tiles start, in window coordinates */
  switchTheme: (next: ResolvedTheme, origin: Point) => void
  switchLocale: (next: Locale) => void
}

const AppearanceContext = createContext<Appearance | null>(null)

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { resolved, setPreference } = useTheme()
  const { locale, setLocale } = useLocale()
  const reduced = useReducedMotion()
  const root = useRef<React.ComponentRef<typeof View>>(null)
  const running = useRef(false)
  const [cascade, setCascade] = useState<{
    image: SkImage
    origin: Point
    next: ResolvedTheme
  } | null>(null)
  const [veil, setVeil] = useState<Locale | null>(null)

  const switchTheme = useCallback(
    async (next: ResolvedTheme, origin: Point) => {
      if (next === resolved || running.current) return
      if (reduced) {
        setPreference(next)
        return
      }
      running.current = true
      const image = await makeImageFromView(root as unknown as RefObject<Component>).catch(
        () => null,
      )
      if (!image) {
        running.current = false
        setPreference(next)
        return
      }
      setCascade({ image, origin, next })
    },
    [resolved, reduced, setPreference],
  )
  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale || running.current) return
      if (reduced) {
        setLocale(next)
        return
      }
      running.current = true
      setVeil(next)
    },
    [locale, reduced, setLocale],
  )
  const next = cascade?.next
  const cover = useCallback(() => {
    if (next) setPreference(next)
  }, [next, setPreference])
  const finish = useCallback(() => {
    running.current = false
    setCascade(null)
    setVeil(null)
  }, [])

  const value = useMemo<Appearance>(
    () => ({ switchTheme: (next, origin) => void switchTheme(next, origin), switchLocale }),
    [switchTheme, switchLocale],
  )
  return (
    <AppearanceContext.Provider value={value}>
      <View style={styles.root}>
        <View ref={root} collapsable={false} style={styles.root}>
          {children}
        </View>
        {cascade ? (
          <ThemeCascade
            image={cascade.image}
            origin={cascade.origin}
            ready={resolved === cascade.next}
            onCover={cover}
            onDone={finish}
          />
        ) : null}
        {veil ? <LanguageVeil next={veil} onDone={finish} /> : null}
      </View>
    </AppearanceContext.Provider>
  )
}

export function useAppearance(): Appearance {
  const value = useContext(AppearanceContext)
  if (!value) throw new Error('useAppearance needs an AppearanceProvider')
  return value
}

const styles = StyleSheet.create({ root: { flex: 1 } })
