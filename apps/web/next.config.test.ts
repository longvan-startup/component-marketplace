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
})
