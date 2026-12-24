/** Shown for a link the app has no page for: the tray toy, then the way out. */
import type { CatalogComponent } from '@marketplace/shared'
import { type ComponentRef, useEffect, useRef } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'

import { nearestComponents } from '../../data/catalog/nearest-components'
import { useLocale } from '../../i18n/locale-context'
import { statusCopy } from '../../i18n/shell/status'
import { useNav } from '../../shell/nav/nav-context'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import { MissingTiles } from './missing-tiles'
import { PathMatches } from './path-matches'
import { StatusScreen } from './status-screen'

export function NotFoundPage({
  path,
  items,
}: {
  path: string
  items: readonly CatalogComponent[]
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = statusCopy[locale]
  const nav = useNav()
  const muted = { color: palette.mutedForeground }
  const bar = useRef<ComponentRef<typeof View>>(null)
  const home = () => nav.goTab('explore')

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      nav.back()
      return true
    })
    return () => subscription.remove()
  }, [nav.back])

  return (
    <StatusScreen onHome={home}>
      <View style={styles.page}>
        <MissingTiles />
        <View style={styles.text}>
          <View style={styles.path}>
            <Text style={[styles.mono, styles.code, { color: palette.primary }]}>404</Text>
            <Text style={[styles.mono, muted]}>·</Text>
            <Text numberOfLines={1} style={[styles.mono, styles.address, muted]}>
              {path}
            </Text>
          </View>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
            {m.notFoundTitle}
          </Text>
          <Text style={[styles.body, muted]}>{m.notFoundBody}</Text>
          <PathMatches
            items={nearestComponents(path, items)}
            onOpen={(slug) => {
              nav.openCatalog()
              nav.openComponent(slug)
            }}
          />
          <View ref={bar} collapsable={false}>
            <ScalePressable
              onPress={() =>
                bar.current?.measureInWindow((x, y, width, height) =>
                  nav.openSearch({ x, y, width, height }),
                )
              }
              accessibilityRole="button"
              style={[
                styles.search,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <LuvaIcon name="search" size={18} color={palette.mutedForeground} />
              <Text numberOfLines={1} style={[styles.hint, muted]}>
                {m.searchHint}
              </Text>
              <View
                style={[
                  styles.shortcut,
                  { backgroundColor: palette.muted, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.keys, muted]}>Ctrl K</Text>
              </View>
            </ScalePressable>
          </View>
          <View style={styles.actions}>
            <Button size="lg" label={m.backHome} onPress={home} />
            <Button
              size="lg"
              variant="secondary"
              label={m.viewComponents}
              onPress={() => nav.openCatalog()}
            />
          </View>
        </View>
      </View>
    </StatusScreen>
  )
}

const styles = StyleSheet.create({
  page: { alignSelf: 'stretch', gap: 40, paddingVertical: 32 },
  text: { gap: 20 },
  path: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mono: { fontFamily: MONO, fontSize: 14, lineHeight: 20 },
  code: { fontWeight: '700' },
  address: { flexShrink: 1 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.75 },
  body: { fontSize: 16, lineHeight: 24 },
  search: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  hint: { flex: 1, fontSize: 16, lineHeight: 24 },
  shortcut: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  keys: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
})
