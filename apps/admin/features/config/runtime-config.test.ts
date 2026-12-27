import { describe, expect, test } from 'bun:test'
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants'
import nextConfig from '../../next.config'
import { resolveAdminApiMode, resolveMarketplaceUrl } from './runtime-config'

const production = { NODE_ENV: 'production' }

describe('admin runtime config', () => {
  test('production refuses sample data', () => {
    expect(() => resolveAdminApiMode(production)).toThrow('API_MODE=live')
    expect(() => resolveAdminApiMode({ ...production, API_MODE: 'mock' })).toThrow('API_MODE=live')
    expect(resolveAdminApiMode({ ...production, API_MODE: 'live' })).toBe('live')
  })

  test('development uses sample data until told otherwise', () => {
    expect(resolveAdminApiMode({ NODE_ENV: 'development' })).toBe('mock')
    expect(resolveAdminApiMode({ NODE_ENV: 'development', API_MODE: 'live' })).toBe('live')
  })

  test('the marketplace address is an origin and is required in production', () => {
    expect(resolveMarketplaceUrl({ MARKETPLACE_URL: 'https://luva.test/' })).toBe(
      'https://luva.test',
    )
    expect(resolveMarketplaceUrl({ NODE_ENV: 'development' })).toBe('http://localhost:3000')
    expect(() => resolveMarketplaceUrl(production)).toThrow('MARKETPLACE_URL')
    for (const bad of ['luva.test', 'javascript:alert(1)']) {
      expect(() => resolveMarketplaceUrl({ MARKETPLACE_URL: bad })).toThrow('http(s)')
    }
  })
})

describe('admin next.config', () => {
  test('a production build without API_MODE=live fails', () => {
    const before = { mode: process.env.API_MODE, node: process.env.NODE_ENV }
    try {
      Object.assign(process.env, { NODE_ENV: 'production' })
      delete process.env.API_MODE
      expect(() => nextConfig(PHASE_PRODUCTION_BUILD)).toThrow('API_MODE=live')
    } finally {
      Object.assign(process.env, { NODE_ENV: before.node })
      if (before.mode !== undefined) process.env.API_MODE = before.mode
    }
  })

  test('every page refuses frames and search engines', async () => {
    const rules = (await nextConfig(PHASE_DEVELOPMENT_SERVER).headers?.()) ?? []
    const all = rules.find((rule) => rule.source === '/:path*')?.headers ?? []
    expect(all).toContainEqual({ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" })
    expect(all).toContainEqual({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })
  })
})
