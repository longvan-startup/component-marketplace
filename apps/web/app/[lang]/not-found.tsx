import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/button'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.common.notFoundTitle }
}

/* Shown for any unknown URL, and by notFound() on the detail page. */
export default async function NotFound() {
  const { common: m } = await getMessages()
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">{m.notFoundTitle}</h1>
      <p className="text-base leading-6 text-muted-foreground">{m.notFoundBody}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({ size: 'lg' })}>
          {m.backHome}
        </Link>
        <Link href="/components" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          {m.viewComponents}
        </Link>
      </div>
    </main>
  )
}
