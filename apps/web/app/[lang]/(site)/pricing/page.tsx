import type { Metadata } from 'next'
import Link from 'next/link'
import { ExpiryNote } from '@/components/pricing/expiry-note'
import { FreeFrame } from '@/components/pricing/free-frame'
import { PlanCard } from '@/components/pricing/plan-card'
import { VipFrame } from '@/components/pricing/vip-frame'
import { buttonClasses } from '@/components/ui/button'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.pricing.metaTitle, description: m.pricing.metaDescription }
}

/* What each plan includes: docs/PRODUCT.md, Free and Pro. */
export default async function PricingPage() {
  const { pricing: m } = await getMessages()

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-4">
      <h1 className="mb-2 text-center text-3xl font-bold tracking-tight sm:text-4xl">{m.title}</h1>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FreeFrame>
          <PlanCard
            name="Free"
            price={m.freePrice}
            points={m.freePoints}
            action={
              <Link href="/register" className={buttonClasses({ size: 'lg', className: 'w-full' })}>
                {m.createFree}
              </Link>
            }
          />
        </FreeFrame>
        {/* Pro has no price and no checkout yet, so it states that and offers no button. */}
        <VipFrame>
          <PlanCard
            featured
            name="Pro"
            price={m.proPrice}
            points={m.proPoints}
            action={
              <p className="flex h-12 items-center justify-center rounded-badge border border-dashed border-white/50 text-sm font-medium">
                {m.proStatus}
              </p>
            }
          />
        </VipFrame>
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
