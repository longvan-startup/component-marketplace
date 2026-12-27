import { buttonClasses } from '@marketplace/web-kit/ui/button'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CenteredPage } from '@/components/centered-page'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).status.notFoundTitle }
}

export default async function NotFound() {
  const m = (await getMessages()).status
  return (
    <CenteredPage>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">{m.notFoundTitle}</h1>
        <p className="text-sm text-muted-foreground">{m.notFoundBody}</p>
      </div>
      <Link href="/" className={buttonClasses({ className: 'w-fit' })}>
        {m.home}
      </Link>
    </CenteredPage>
  )
}
