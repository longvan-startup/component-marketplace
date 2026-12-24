/** Pricing: glass hero, plan cards, comparison table and questions. */
import { StyleSheet, View } from 'react-native'

import { InViewSection } from '../../../effects/in-view'
import { useLocale } from '../../../i18n/locale-context'
import { pricingCopy } from '../../../i18n/pages/pricing'
import { Accordion } from '../accordion'
import { Comparison } from './comparison'
import { PricingHero } from './hero/pricing-hero'
import { PlanCards } from './plans/plan-cards'

/** The web opens "what happens when Pro ends" first. */
const OPEN_FIRST = 'expiry'

export function PricingPage() {
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  return (
    <>
      <InViewSection>
        <PricingHero subtitle={m.heroSubtitle} />
      </InViewSection>
      <InViewSection style={styles.section}>
        <PlanCards />
      </InViewSection>
      <View style={styles.compare}>
        <Comparison />
      </View>
      <View style={styles.faq}>
        <Accordion items={m.faqs} initialId={OPEN_FIRST} />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 40 },
  compare: { paddingHorizontal: 16, paddingTop: 72 },
  faq: { paddingHorizontal: 16, paddingTop: 64, paddingBottom: 80 },
})
