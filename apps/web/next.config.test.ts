import { describe, expect, test } from 'bun:test'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import nextConfig from './next.config'

describe('next.config headers', () => {
  test('exposes CORS headers for all static and demo assets used by sandboxed iframes', async () => {
    const config = nextConfig(PHASE_PRODUCTION_BUILD)
    const rules = (await config.headers?.()) ?? []

    expect(rules).toEqual([
      {
        source: '/_next/static/:asset*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
      {
        source: '/demo/:asset*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
    ])
  })

  test('sends old /admin links to ADMIN_URL, and nowhere when it is unset', async () => {
    const before = process.env.ADMIN_URL
    try {
      process.env.ADMIN_URL = 'https://admin.example/'
      const rules = await nextConfig(PHASE_PRODUCTION_BUILD).redirects?.()
      expect(rules?.map((rule) => rule.source)).toEqual([
        '/admin/:path*',
        '/en/admin/:path*',
        '/vi/admin/:path*',
      ])
      expect(rules?.[0]?.destination).toBe('https://admin.example/:path*')

      delete process.env.ADMIN_URL
      expect(await nextConfig(PHASE_PRODUCTION_BUILD).redirects?.()).toEqual([])
    } finally {
      if (before === undefined) delete process.env.ADMIN_URL
      else process.env.ADMIN_URL = before
    }
  })
})
