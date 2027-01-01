/** The screen of the active tab. */
import { StyleSheet } from 'react-native'
import Animated, { FadeIn, type SharedValue } from 'react-native-reanimated'

import { AccountScreen } from '../features/account/account-screen'
import { CatalogScreen } from '../features/catalog/gallery/catalog-screen'
import { CommunityScreen } from '../features/community/community-screen'
import type { HubStart } from '../features/community/state/use-hub'
import { ExploreScreen } from '../features/explore/explore-screen'
import { useHeaderHeight } from '../ui/header/top-bar'
import { useNav } from './nav/nav-context'
import type { CatalogState } from './use-catalog-state'

interface TabStageProps {
  scrollY: SharedValue<number>
  catalog: CatalogState
  community: { key: number; start: HubStart }
}

export function TabStage({ scrollY, catalog, community }: TabStageProps) {
  const nav = useNav()
  const topInset = useHeaderHeight()
  return (
    <Animated.View key={nav.tab} entering={FadeIn.duration(180)} style={styles.stage}>
      {nav.tab === 'explore' ? (
        <ExploreScreen scrollY={scrollY} topInset={topInset} items={catalog.items} />
      ) : null}
      {nav.tab === 'catalog' ? (
        <CatalogScreen
          scrollY={scrollY}
          topInset={topInset}
          items={catalog.items}
          savedSlugs={catalog.savedSlugs}
          status={catalog.status}
          filter={catalog.filter}
          onChangeFilter={catalog.setFilter}
          onToggleSave={catalog.toggleSave}
          onRetry={catalog.load}
          onOpen={nav.openBench}
        />
      ) : null}
      {nav.tab === 'community' ? (
        <CommunityScreen
          key={community.key}
          items={catalog.items}
          topInset={topInset}
          scrollY={scrollY}
          start={community.start}
        />
      ) : null}
      {nav.tab === 'account' ? <AccountScreen scrollY={scrollY} topInset={topInset} /> : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({ stage: { flex: 1 } })
