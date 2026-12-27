import { Logo } from '@marketplace/web-kit/brand/logo'
import { LanguageToggle } from '@marketplace/web-kit/i18n/language-toggle'
import { ThemeToggle } from '@marketplace/web-kit/theme/theme-toggle'
import type { ReactNode } from 'react'

/* One column in the middle of the screen: sign-in, 404 and error pages. */
export function CenteredPage({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-background px-4 py-20 text-foreground">
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <main className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8">
        <Logo className="w-fit" />
        {children}
      </main>
    </div>
  )
}
