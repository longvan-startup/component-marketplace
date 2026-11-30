import type { Metadata } from 'next'
import Link from 'next/link'
import { HeroDotField } from '@/components/effects/hero-dot-field'
import { Logo } from '@/components/layout/logo'
import { MissingTiles } from '@/components/layout/missing-tiles'
import { SearchForm } from '@/components/layout/nav/search-form'
import { buttonClasses } from '@/components/ui/button'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.common.notFoundTitle }
}

/* Shown for any unknown URL. */
export default async function NotFound() {
  const { common: m } = await getMessages()
  return (
    <main className="flex min-h-screen flex-col">
      <section className="relative isolate flex flex-1 flex-col items-center overflow-hidden px-4 py-6 text-center">
        {/* dots that dent under the pointer, behind everything */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <HeroDotField grid={{ spacing: 24, offset: 12, radius: 1.5 }} />
        </div>
        <header className="self-start">
          <Logo />
        </header>
        <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5">
          <p className="sr-only">404</p>
          <MissingTiles />
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{m.notFoundTitle}</h1>
          <p className="text-base leading-6 text-muted-foreground">{m.notFoundBody}</p>
          <SearchForm className="h-12 w-full" placeholder={m.searchHint} />
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className={buttonClasses({ size: 'lg' })}>
              {m.backHome}
            </Link>
            <Link
              href="/components"
              className={buttonClasses({ variant: 'secondary', size: 'lg' })}
            >
              {m.viewComponents}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
