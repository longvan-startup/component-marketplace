'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { Button, buttonClasses } from '@/components/ui/button'
import { useMessages } from '@/i18n/client'

/* Shown when a page under the root layout throws while rendering. The error
   detail goes to the console for developers, never to the page. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const m = useMessages().common

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{m.errorTitle}</h1>
      <p className="text-base leading-6 text-muted-foreground">{m.errorBody}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={reset}>
          {m.retry}
        </Button>
        <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          {m.backHome}
        </Link>
      </div>
    </main>
  )
}
