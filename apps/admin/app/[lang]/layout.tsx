import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { InlineScript } from '@marketplace/web-kit/theme/inline-script'
import { THEME_INIT_SCRIPT } from '@marketplace/web-kit/theme/theme'
import { MarketplaceUrlProvider } from '@/features/config/marketplace-url'
import { resolveMarketplaceUrl } from '@/features/config/runtime-config'
import { getLocale, getMessages } from '@/i18n/server'

/* Rendered per request, so the environment of the running server is used, not the build's. */
export const dynamic = 'force-dynamic'

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const title = (await getMessages()).shell.metaTitle
  return {
    title: { default: `${title} | Luva UI`, template: `%s | ${title} Luva UI` },
    robots: { index: false, follow: false },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  return (
    // The head script sets data-theme before React hydrates, hence the suppression.
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <InlineScript html={THEME_INIT_SCRIPT} />
      </head>
      <body className="min-h-screen" data-smoke="admin">
        <LocaleProvider locale={locale}>
          <MarketplaceUrlProvider url={resolveMarketplaceUrl()}>{children}</MarketplaceUrlProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
