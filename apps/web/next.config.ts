import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'

const nextConfig = (phase: string): NextConfig => ({
  // Vercel's Next adapter uses the default output; Docker opts into standalone.
  ...(process.env.NEXT_OUTPUT_STANDALONE === '1' ? { output: 'standalone' } : {}),
  reactStrictMode: true,
  transpilePackages: ['@marketplace/registry', '@marketplace/web-kit'],
  experimental: { agentUpgrade: 'security' },
  async headers() {
    return [
      {
        // Sandboxed demos have opaque origins (Origin: null); Next static assets are public.
        source: '/_next/static/:asset*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
      {
        // Demo SVG/media assets loaded inside sandboxed iframes also need CORS for opaque origins.
        source: '/demo/:asset*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
    ]
  },
  ...(phase === PHASE_PRODUCTION_BUILD && {
    typescript: { tsconfigPath: 'tsconfig.typecheck.json' },
  }),
})

export default nextConfig
