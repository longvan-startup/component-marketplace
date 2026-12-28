import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants'

/** The admin app (apps/admin) has its own address; old /admin links are sent there. */
function adminRedirects(phase: string) {
  const local = phase === PHASE_DEVELOPMENT_SERVER ? 'http://localhost:3001' : ''
  const admin = (process.env.ADMIN_URL || local).replace(/\/+$/, '')
  if (!admin) return []
  return ['', '/en', '/vi'].map((prefix) => ({
    source: `${prefix}/admin/:path*`,
    destination: `${admin}/:path*`,
    permanent: false,
  }))
}

const nextConfig = (phase: string): NextConfig => ({
  // Vercel's Next adapter uses the default output; Docker opts into standalone.
  ...(process.env.NEXT_OUTPUT_STANDALONE === '1' ? { output: 'standalone' } : {}),
  reactStrictMode: true,
  transpilePackages: ['@marketplace/registry', '@marketplace/web-kit'],
  experimental: { agentUpgrade: 'security' },
  async redirects() {
    return adminRedirects(phase)
  },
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
      {
        // The song keeps its file name, so give a new song a new name.
        source: '/audio/:asset*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }],
      },
    ]
  },
  ...(phase === PHASE_PRODUCTION_BUILD && {
    typescript: { tsconfigPath: 'tsconfig.typecheck.json' },
  }),
})

export default nextConfig
