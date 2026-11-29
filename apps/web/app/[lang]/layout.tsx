import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'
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

export const metadata: Metadata = {
  title: {
    default: 'Luva UI',
    template: '%s | Luva UI',
  },
  description:
    'Marketplace for reusable UI components & animations, built by developers for developers.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The head script sets data-theme before React hydrates, hence the suppression.
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant script from lib/theme, no user input. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen" data-smoke="web">
        {children}
      </body>
    </html>
  )
}
