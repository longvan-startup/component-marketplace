/**
 * The frame of the 404 and error pages: the logo, a dot field that dents under
 * the pointer, and one centred column holding the picture, text and actions.
 */
import type { ReactNode } from 'react'
import { HeroDotField } from '../../effects/hero-dot-field'
import { Logo } from '../logo'

export function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col">
      <section className="relative isolate flex flex-1 flex-col items-center overflow-hidden px-4 py-6 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <HeroDotField grid={{ spacing: 24, offset: 12, radius: 1.5 }} />
        </div>
        <header className="self-start">
          <Logo />
        </header>
        <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5">
          {children}
        </div>
      </section>
    </main>
  )
}
