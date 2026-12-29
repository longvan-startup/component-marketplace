/** Sticky header over every page: logo, music and the menu, like the web on phones. */
import { useCallback, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useNav } from '../../shell/nav/nav-context'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../icons'
import { LuvaLogo } from '../logo/luva-logo'
import { ScalePressable } from '../primitives'
import { MenuPanel } from './menu-panel'
import { MusicButton } from './music-button'
import { MusicPanel } from './music-panel'
import { useStickyHeader } from './use-sticky-header'

const BAR_HEIGHT = 64
const EDGE = 16
const GAP = 6
const MENU = 44
/** The volume panel lines up with the right edge of the music button. */
const MUSIC_RIGHT = EDGE + MENU + GAP

/** Space the bar covers at the top of the screen, status bar included. */
export function useHeaderHeight(): number {
  return useSafeAreaInsets().top + BAR_HEIGHT
}

export function TopBar({ scrollY }: { scrollY: SharedValue<number> }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const height = useHeaderHeight()
  const [panel, setPanel] = useState<'menu' | 'music' | null>(null)
  const open = panel === 'menu'
  const close = useCallback(() => setPanel(null), [])
  const { slideStyle, solidStyle } = useStickyHeader(scrollY, height)

  return (
    <>
      {open ? <MenuPanel top={height} onClose={close} /> : null}
      <Animated.View style={[styles.bar, { height, paddingTop: insets.top }, slideStyle]}>
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.backdrop,
            { backgroundColor: palette.surface, borderBottomColor: palette.border },
            open ? null : solidStyle,
          ]}
        />
        <Pressable
          onPress={() => {
            close()
            nav.goTab('explore')
          }}
          hitSlop={10}
          accessibilityRole="link"
        >
          <LuvaLogo />
        </Pressable>
        <View style={styles.controls}>
          <MusicButton open={panel === 'music'} onOpen={() => setPanel('music')} />
          <ScalePressable
            onPress={() => setPanel(open ? null : 'menu')}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            accessibilityLabel={open ? m.closeMenu : m.openMenu}
            style={styles.menu}
          >
            <LuvaIcon name={open ? 'close' : 'menu'} color={palette.foreground} size={20} />
          </ScalePressable>
        </View>
      </Animated.View>
      <MusicPanel
        open={panel === 'music'}
        top={height}
        right={MUSIC_RIGHT}
        style={slideStyle}
        onClose={close}
      />
      {/* the bar slides away, but content must never run under the clock */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.status,
          { height: insets.top, backgroundColor: palette.surface },
          solidStyle,
        ]}
      />
    </>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 46,
    elevation: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: EDGE,
  },
  status: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 47,
    /* only for the order: the web's bar has no shadow */
    elevation: 47,
    shadowColor: 'transparent',
  },
  backdrop: { borderBottomWidth: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: GAP },
  menu: { width: MENU, height: MENU, alignItems: 'center', justifyContent: 'center' },
})
