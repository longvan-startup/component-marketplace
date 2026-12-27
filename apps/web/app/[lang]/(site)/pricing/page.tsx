import { resolveApiMode } from '@marketplace/web-kit/session/auth-source'
import type { Metadata } from 'next'
import { MembershipProvider } from '@/components/membership/membership-provider'
import { FreeAction, ProAction } from '@/components/pricing/plan-actions'
import { PricingCards } from '@/components/pricing/sections/pricing-cards'
import { PricingComparison } from '@/components/pricing/sections/pricing-comparison'
import { PricingFaq } from '@/components/pricing/sections/pricing-faq'
import { PricingHero } from '@/components/pricing/sections/pricing-hero'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.pricing.metaTitle, description: m.pricing.metaDescription }
}

/* Free + Pro membership page following docs/PRODUCT.md with Phation-inspired studio hierarchy. */
export default async function PricingPage() {
  const { pricing: m } = await getMessages()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 pb-12">
      <PricingHero subtitle={m.heroSubtitle} />

      <MembershipProvider apiMode={resolveApiMode()}>
        <PricingCards freeAction={<FreeAction />} proAction={<ProAction />} />
      </MembershipProvider>

      <PricingComparison
        heading={m.compareHeading}
        rows={m.compareRows}
        includedLabel={m.includedLabel}
        notIncludedLabel={m.notIncludedLabel}
      />

      <PricingFaq heading={m.faqHeading} items={m.faqs} />
    </div>
  )
}
