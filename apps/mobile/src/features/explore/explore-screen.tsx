/** Home, in the same order as the web: hero, arc, categories, Pro, why, cinema, makers. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { InViewSection, ScrollProvider } from '../../effects/in-view'
import { useNav } from '../../shell/nav/nav-context'
import { useTabScroll } from '../../shell/nav/use-tab-scroll'
import { SPACING } from '../../theme/tokens'
import { Footer } from '../../ui/footer/footer'
import { CategoryCards } from './categories/category-cards'
import { Manifesto } from './cinema/manifesto'
import { SandPortraits } from './cinema/sand-portraits'
import { VideoBand } from './cinema/video-band'
import { FeaturedDeck } from './featured-deck'
import { Hero } from './hero/hero'
import { ProBanner } from './pro-banner'
import { WhySection } from './why-section'

interface ExploreScreenProps {
  scrollY: SharedValue<number>
  topInset: number
  items: readonly CatalogComponent[]
}

export function ExploreScreen({ scrollY, topInset, items }: ExploreScreenProps) {
  const nav = useNav()
  const scroll = useTabScroll(scrollY)
  const browse = () => nav.openCatalog()
  const openPricing = () => nav.open({ name: 'pricing' })

  return (
    <ScrollProvider value={scrollY}>
      <Animated.ScrollView {...scroll} showsVerticalScrollIndicator={false}>
        <InViewSection style={styles.hero}>
          <Hero topInset={topInset} onOpenCatalog={browse} onOpenPricing={openPricing} />
        </InViewSection>
        <InViewSection style={styles.section}>
          <FeaturedDeck items={items} onOpenComponent={nav.openBench} onBrowseAll={browse} />
        </InViewSection>
        <InViewSection style={styles.section}>
          <CategoryCards
            items={items}
            onOpenCatalog={(category) => nav.openCatalog({ category })}
          />
        </InViewSection>
        <InViewSection style={styles.section}>
          <ProBanner onOpenPricing={openPricing} onBrowseCatalog={browse} />
        </InViewSection>
        <InViewSection style={styles.section}>
          <WhySection />
        </InViewSection>
        <InViewSection>
          <Manifesto />
        </InViewSection>
        <InViewSection>
          <VideoBand />
        </InViewSection>
        <InViewSection style={styles.last}>
          <SandPortraits />
        </InViewSection>
        <Footer />
      </Animated.ScrollView>
    </ScrollProvider>
  )
}

const GAP = 96

const styles = StyleSheet.create({
  hero: { paddingBottom: GAP },
  section: { paddingHorizontal: SPACING.lg, paddingBottom: GAP },
  last: { paddingHorizontal: SPACING.lg, paddingTop: GAP, paddingBottom: 64 },
})
