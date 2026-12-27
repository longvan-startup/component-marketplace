'use client'

import { Button } from '@marketplace/web-kit/ui/button'
import { useEffect } from 'react'
import { CenteredPage } from '@/components/centered-page'
import { useMessages } from '@/i18n/client'

/* The error detail goes to the console for developers, never to the page. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const m = useMessages().status

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <CenteredPage>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">{m.errorTitle}</h1>
        <p className="text-sm text-muted-foreground">{m.errorBody}</p>
      </div>
      <Button onClick={reset} className="w-fit">
        {m.retry}
      </Button>
    </CenteredPage>
  )
}
