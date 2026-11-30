import type { Metadata } from 'next'
import Link from 'next/link'
import { SearchForm } from '@/components/layout/nav/search-form'
import { MissingTiles } from '@/components/layout/status/missing-tiles'
import { StatusScreen } from '@/components/layout/status/status-screen'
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
    <StatusScreen>
      <p className="sr-only">404</p>
      <MissingTiles />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{m.notFoundTitle}</h1>
      <p className="text-base leading-6 text-muted-foreground">{m.notFoundBody}</p>
      <SearchForm className="h-12 w-full" placeholder={m.searchHint} />
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({ size: 'lg' })}>
          {m.backHome}
        </Link>
        <Link href="/components" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          {m.viewComponents}
        </Link>
      </div>
    </StatusScreen>
  )
}
