import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { resolveAdminApiMode } from './features/config/runtime-config'

const nextConfig = (phase: string): NextConfig => {
  // Stops a build that would ship sample data and an open admin gate.
  if (phase === PHASE_PRODUCTION_BUILD) resolveAdminApiMode()
  return {
    reactStrictMode: true,
    transpilePackages: ['@marketplace/web-kit'],
    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            // No other site may show the admin in a frame.
            { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
            { key: 'X-Frame-Options', value: 'DENY' },
            { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ],
        },
      ]
    },
    ...(phase === PHASE_PRODUCTION_BUILD && {
      typescript: { tsconfigPath: 'tsconfig.typecheck.json' },
    }),
  }
}

export default nextConfig
