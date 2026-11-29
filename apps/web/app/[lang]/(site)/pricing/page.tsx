import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.pricing.metaTitle, description: m.pricing.metaDescription }
}

export default async function PricingPage() {
  const { pricing: m } = await getMessages()
  return (
    <section className="flex flex-col gap-8">
      <header className="flex max-w-2xl flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{m.title}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{m.intro}</p>
      </header>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <li>
          <Card className="flex h-full flex-col gap-4 p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold tracking-tight">Free</h2>
              <p className="text-sm text-muted-foreground">{m.freeNote}</p>
            </div>
            <ul className="flex flex-col gap-2 text-sm leading-6">
              {m.freePoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <Link href="/register" className={buttonClasses({ className: 'mt-auto w-fit' })}>
              {m.createFree}
            </Link>
          </Card>
        </li>
        <li>
          <Card className="flex h-full flex-col gap-4 p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold tracking-tight">Pro</h2>
              <p className="text-sm text-muted-foreground">{m.proNote}</p>
            </div>
            <ul className="flex flex-col gap-2 text-sm leading-6">
              {m.proPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="mt-auto text-sm font-medium">{m.noPrice}</p>
          </Card>
        </li>
      </ul>
    </section>
  )
}
