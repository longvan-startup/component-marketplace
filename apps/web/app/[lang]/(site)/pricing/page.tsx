import type { Metadata } from 'next'
import Link from 'next/link'
import { ExpiryNote } from '@/components/pricing/expiry-note'
import { PlanCard } from '@/components/pricing/plan-card'
import { buttonClasses } from '@/components/ui/button'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.pricing.metaTitle, description: m.pricing.metaDescription }
}

/* Which rights each plan includes (docs/PRODUCT.md, Free and Pro). */
const RIGHTS = [
  { key: 'preview', free: true },
  { key: 'installFree', free: true },
  { key: 'installPro', free: false },
  { key: 'updatePro', free: false },
] as const

export default async function PricingPage() {
  const { pricing: m } = await getMessages()
  const rows = (plan: 'free' | 'pro') =>
    RIGHTS.map((right) => ({
      label: m.features[right.key],
      included: plan === 'pro' || right.free,
    }))
  const labels = { includedLabel: m.included, excludedLabel: m.excluded }

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-4">
      <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">{m.title}</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <PlanCard
          {...labels}
          name="Free"
          price={m.freePrice}
          rows={rows('free')}
          action={
            <Link href="/register" className={buttonClasses({ size: 'lg', className: 'w-full' })}>
              {m.createFree}
            </Link>
          }
        />
        {/* Pro has no price and no checkout yet, so it states that and offers no button. */}
        <PlanCard
          {...labels}
          featured
          name="Pro"
          price={m.proPrice}
          rows={rows('pro')}
          action={
            <p className="flex h-12 items-center justify-center rounded-badge border border-dashed border-primary-foreground/60 text-sm font-medium">
              {m.proStatus}
            </p>
          }
        />
      </div>

      <ExpiryNote
        title={m.expiryTitle}
        items={[
          { id: 'keeps', label: m.keeps, body: m.keepsBody },
          { id: 'stops', label: m.stops, body: m.stopsBody },
        ]}
      />
    </section>
  )
}
