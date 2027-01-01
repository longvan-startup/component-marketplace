/** The app frame: one header over the tabs and pages, then search and the popup. */
import { StyleSheet, View } from 'react-native'
import { useDerivedValue, useSharedValue } from 'react-native-reanimated'

import { AuthScreen } from '../features/auth/auth-screen'
import { Bench } from '../features/catalog/bench/bench'
import { CommunityProvider } from '../features/community/state/community-context'
import { AppPage } from '../features/pages/app-page'
import { SearchDialog } from '../features/search/search-dialog'
import { CrashGuard } from '../features/status/crash-guard'
import { NotFoundPage } from '../features/status/not-found-page'
import { useTheme } from '../theme/theme-context'
import { LAYOUT } from '../theme/tokens'
import { FloatingTabBar } from '../ui/floating-tab-bar'
import { TopBar } from '../ui/header/top-bar'
import { useAmbientLock } from './audio/ambient-context'
import { BlurProvider, BlurStage } from './blur-behind'
import { ChromeProvider, useChromeState } from './chrome-context'
import { NavProvider } from './nav/nav-context'
import { isAuthRoute } from './nav/routes'
import { useNavState } from './nav/use-nav-state'
import { MembershipProvider } from './session/membership-context'
import { SessionProvider } from './session/session-context'
import { SessionFeedback } from './session/session-feedback'
import { TabStage } from './tab-stage'
import { type CatalogState, useCatalogState } from './use-catalog-state'

export function MobileShell({ apiBaseUrl }: { apiBaseUrl: string }) {
  const catalog = useCatalogState(apiBaseUrl)
  return (
    <SessionProvider apiBaseUrl={apiBaseUrl} mode={catalog.demo ? 'demo' : 'live'}>
      <MembershipProvider>
        <CommunityProvider>
          <BlurProvider>
            <ShellFrame apiBaseUrl={apiBaseUrl} catalog={catalog} />
          </BlurProvider>
        </CommunityProvider>
      </MembershipProvider>
    </SessionProvider>
  )
}

function ShellFrame({ apiBaseUrl, catalog }: { apiBaseUrl: string; catalog: CatalogState }) {
  const { palette } = useTheme()
  const state = useNavState(catalog)
  const { nav, tabs, bench, search } = state
  const { route } = nav
  const chrome = useChromeState()
  useAmbientLock(bench?.item.slug ?? null)

  /* a page scrolls on its own, so the tab under it keeps its place */
  const pageScrollY = useSharedValue(0)
  const paged = route !== null
  const headerScrollY = useDerivedValue(() => (paged ? pageScrollY.value : tabs.scrollY.value))

  const home = () => {
    state.closeBench()
    state.closeSearch()
    nav.goTab('explore')
  }

  return (
    <NavProvider value={nav}>
      <ChromeProvider value={chrome}>
        <CrashGuard onHome={home}>
          <View style={[styles.safe, { backgroundColor: palette.background }]}>
            <BlurStage style={styles.frame}>
              <View {...tabs.panHandlers} style={styles.stage}>
                <TabStage scrollY={tabs.scrollY} catalog={catalog} community={state.community} />
              </View>
              {paged ? null : (
                <FloatingTabBar tabs={tabs.tabs} activeTab={nav.tab} onSelect={nav.goTab} />
              )}
              {route && !isAuthRoute(route) && route.name !== 'not-found' ? (
                <AppPage
                  key={route.name}
                  route={route}
                  items={catalog.items}
                  scrollY={pageScrollY}
                />
              ) : null}
              <TopBar scrollY={headerScrollY} />
              <SessionFeedback />
            </BlurStage>
            {isAuthRoute(route) ? <AuthScreen route={route} /> : null}
            {route?.name === 'not-found' ? (
              <NotFoundPage path={route.path} items={catalog.items} />
            ) : null}
            {bench ? (
              <Bench
                key={bench.item.slug}
                target={bench}
                saved={catalog.savedSlugs.includes(bench.item.slug)}
                access={{
                  apiBaseUrl,
                  live: !catalog.demo,
                  onSignIn: () => nav.open({ name: 'login' }),
                  onOpenPricing: () => nav.open({ name: 'pricing' }),
                }}
                onToggleSave={catalog.toggleSave}
                onSelectTag={(tag) => nav.openCatalog({ tag })}
                onOpenCommunity={(slug) => nav.openCommunity({ slug })}
                onOpenSecurity={() => nav.open({ name: 'security' })}
                onClosed={state.closeBench}
              />
            ) : null}
            {search ? (
              <SearchDialog
                items={catalog.items}
                status={catalog.status}
                origin={search.origin}
                onRetry={catalog.load}
                onClosed={state.closeSearch}
              />
            ) : null}
          </View>
        </CrashGuard>
      </ChromeProvider>
    </NavProvider>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: LAYOUT.tabletMaxWidth },
  stage: { flex: 1 },
})
