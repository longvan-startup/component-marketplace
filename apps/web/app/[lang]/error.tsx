'use client'

import { Button, buttonClasses } from '@marketplace/web-kit/ui/button'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { BrokenStack } from '@/components/layout/status/broken-stack'
import { StatusScreen } from '@/components/layout/status/status-screen'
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
  /* the blocks stand up while the retry button is pointed at or focused */
  const [steady, setSteady] = useState(false)

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusScreen>
      <BrokenStack steady={steady} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{m.errorTitle}</h1>
      <p className="text-base leading-6 text-muted-foreground">{m.errorBody}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          size="lg"
          onClick={reset}
          onPointerEnter={() => setSteady(true)}
          onPointerLeave={() => setSteady(false)}
          onFocus={() => setSteady(true)}
          onBlur={() => setSteady(false)}
        >
          {m.retry}
        </Button>
        <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          {m.backHome}
        </Link>
      </div>
    </StatusScreen>
  )
}
