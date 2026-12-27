/**
 * The frame of the 404 and error pages: the logo, the theme switch, a dot field
 * that dents under the pointer, and the content in the middle (one narrow column,
 * or a wide two-part layout).
 *
 * The theme switch is not only a control here. Next serves these pages as an
 * error shell and builds the layout in the browser, so the head script that sets
 * the theme never runs; the switch puts the stored theme back when it mounts.
 */

import { Logo } from '@marketplace/web-kit/brand/logo'
import { ThemeToggle } from '@marketplace/web-kit/theme/theme-toggle'
import type { ReactNode } from 'react'
import { HeroDotField } from '../../effects/hero-dot-field'

export function StatusScreen({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className="flex min-h-screen flex-col">
      <section className="relative isolate flex flex-1 flex-col items-center overflow-hidden px-4 py-6 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <HeroDotField grid={{ spacing: 24, offset: 12, radius: 1.5 }} />
        </div>
        <header className="flex w-full items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>
        <div
          className={`flex w-full flex-1 flex-col items-center justify-center gap-5 ${wide ? 'max-w-6xl py-8' : 'max-w-md'}`}
        >
          {children}
        </div>
      </section>
    </main>
  )
}
