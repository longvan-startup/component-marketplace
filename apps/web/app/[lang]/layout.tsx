import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'
import { AppSplash } from '@/components/layout/splash/app-splash'
import { SPLASH_INIT_SCRIPT } from '@/components/layout/splash/splash-state'
import { InlineScript } from '@/components/layout/theme/inline-script'
import { LocaleProvider } from '@/i18n/client'
import { LOCALES } from '@/i18n/config'
import { getLocale, getMessages } from '@/i18n/server'
import { THEME_INIT_SCRIPT } from '@/lib/theme'

/* Server Component by default — the root layout NEVER becomes a client
   component; client islands opt in per leaf component (`'use client'`). */

/* Inter is the Figma typeface; the `vietnamese` subset covers UI copy. The
   variable feeds --font-sans in globals.css. */
const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return {
    title: { default: 'Luva UI', template: '%s | Luva UI' },
    description: m.common.siteDescription,
  }
}

/* Every page is rendered once per language; proxy.ts picks one per request. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  return (
    // The head script sets data-theme before React hydrates, hence the suppression.
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <InlineScript html={THEME_INIT_SCRIPT} />
        <InlineScript html={SPLASH_INIT_SCRIPT} />
      </head>
      <body className="min-h-screen" data-smoke="web">
        <LocaleProvider locale={locale}>
          <AppSplash />
          {children}
        </LocaleProvider>
      </body>
    </html>
  )
}
