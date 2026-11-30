'use client'

/**
 * A script that runs while the browser parses the server HTML, before the first
 * paint. When React renders it again in the browser (switching language
 * re-renders the root layout) it is only text: a script rendered there would not
 * run anyway, and the plain-text type stops React from reporting it. It must be a
 * Client Component so that the browser gets its own `type`. Pattern from the
 * Next.js guide "Preventing flash before hydration".
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      // biome-ignore lint/security/noDangerouslySetInnerHtml: constant strings from our own code, no user input.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
