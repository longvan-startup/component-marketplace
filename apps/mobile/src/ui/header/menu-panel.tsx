/**
 * The open menu: search, the site sections, the account or the sign-in buttons,
 * then theme and language. It drops in and its rows follow one by one.
 */
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef } from 'react'
import { BackHandler, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { quartOut, segment } from '../../effects/timeline'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useNav } from '../../shell/nav/nav-context'
import { useSession } from '../../shell/session/session-context'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../controls/button'
import { LuvaIcon } from '../icons'
import { Text } from '../typography/text'
import { MenuAccount } from './menu-account'
import { MenuRow, Reveal } from './menu-parts'
import { NavPreferences } from './nav-preferences'

const LENGTH_S = 0.9

export function MenuPanel({ top, onClose }: { top: number; onClose: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const nav = useNav()
  const { user } = useSession()
  const reduced = useReducedMotion()
  const t = useSharedValue(reduced ? LENGTH_S : 0)

  useEffect(() => {
    t.value = withTiming(LENGTH_S, { duration: LENGTH_S * 1000, easing: Easing.linear })
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [t, onClose])

  /* a new language closes the menu, out of sight behind the language curtain */
  const openedIn = useRef(locale)
  useEffect(() => {
    if (locale !== openedIn.current) onClose()
  }, [locale, onClose])

  const drop = useAnimatedStyle(() => {
    const p = quartOut(segment(t.value, 0, 0.3))
    return { opacity: p, transform: [{ translateY: -10 * (1 - p) }] }
  })
  const go = (action: () => void) => () => {
    onClose()
    action()
  }
  const here = nav.route?.name ?? nav.tab
  const links = [
    { label: m.nav.catalog, active: here === 'catalog', go: () => nav.goTab('catalog') },
    { label: m.nav.pricing, active: here === 'pricing', go: () => nav.open({ name: 'pricing' }) },
    { label: m.nav.community, active: here === 'community', go: () => nav.goTab('community') },
  ]
  const after = links.length + 1
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer, { top }]}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={m.closeMenu}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        style={[
          styles.panel,
          { backgroundColor: palette.surface, borderBottomColor: palette.border },
          drop,
        ]}
      >
        <LinearGradient
          colors={[
            alpha(palette.primary, 0),
            alpha(palette.primary, 0.6),
            alpha(palette.primary, 0),
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.edge}
        />
        <Reveal index={0} t={t}>
          <Pressable
            onPress={go(() => nav.openSearch())}
            accessibilityRole="button"
            style={[
              styles.search,
              { backgroundColor: palette.background, borderColor: palette.border },
            ]}
          >
            <LuvaIcon name="search" color={palette.mutedForeground} size={18} />
            <Text style={[styles.searchText, { color: palette.mutedForeground }]}>
              {m.searchComponents}
            </Text>
          </Pressable>
        </Reveal>
        <View style={styles.links}>
          {links.map((link, index) => (
            <Reveal key={link.label} index={index + 1} t={t}>
              <MenuRow label={link.label} active={link.active} onPress={go(link.go)} />
            </Reveal>
          ))}
        </View>
        {user ? (
          <MenuAccount user={user} index={after} t={t} go={go} />
        ) : (
          <Reveal index={after} t={t}>
            <View style={[styles.guest, { borderTopColor: palette.border }]}>
              <Button
                label={m.nav.login}
                variant="secondary"
                onPress={go(() => nav.open({ name: 'login' }))}
                style={styles.half}
              />
              <Button
                label={m.nav.register}
                onPress={go(() => nav.open({ name: 'register' }))}
                style={styles.half}
              />
            </View>
          </Reveal>
        )}
        <Reveal index={after + (user ? 4 : 1)} t={t}>
          <View style={[styles.preferences, { borderTopColor: palette.border }]}>
            <NavPreferences />
          </View>
        </Reveal>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: { zIndex: 45, elevation: 45, overflow: 'hidden' },
  panel: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    boxShadow: `0 28px 60px -20px ${alpha(BLACK, 0.6)}`,
  },
  edge: { position: 'absolute', left: 32, right: 32, top: 0, height: 1 },
  search: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  searchText: { fontSize: 14, lineHeight: 20 },
  links: { marginTop: 12, gap: 2 },
  guest: { marginTop: 16, flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingTop: 16 },
  half: { flex: 1 },
  preferences: { marginTop: 12, borderTopWidth: 1, paddingTop: 8 },
})
