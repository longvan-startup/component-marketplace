import { describe, expect, test } from 'bun:test'
import { localizedDemoSrc, stripLocale } from '@marketplace/web-kit/i18n/config'
import { NextRequest } from 'next/server'
import { config, proxy } from '../proxy'

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost${path}`, cookie ? { headers: { cookie } } : undefined)
const rewrittenTo = (response: Response) => response.headers.get('x-middleware-rewrite')

describe('language proxy', () => {
  test('without a saved choice the Vietnamese route is rendered', () => {
    expect(rewrittenTo(proxy(request('/')))).toBe('http://localhost/vi')
    expect(rewrittenTo(proxy(request('/pricing?x=1')))).toBe('http://localhost/vi/pricing?x=1')
  })

  test('the saved cookie picks the route; an unknown value falls back', () => {
    expect(rewrittenTo(proxy(request('/login', 'luva-locale=en')))).toBe(
      'http://localhost/en/login',
    )
    expect(rewrittenTo(proxy(request('/login', 'luva-locale=fr')))).toBe(
      'http://localhost/vi/login',
    )
  })

  test('a language in the URL is saved and removed from the address', () => {
    const response = proxy(request('/en/components?q=a'))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost/components?q=a')
    expect(response.headers.get('set-cookie')).toContain('luva-locale=en')
  })

  test('demo iframes keep their language prefix', () => {
    const response = proxy(request('/en/runtime/stone-skip'))
    expect(response.headers.get('location')).toBeNull()
    expect(rewrittenTo(response)).toBeNull()
  })

  test('the API, Next internals and files are not matched', () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`)
    expect(matcher.test('/components')).toBe(true)
    for (const path of ['/api/auth/session', '/_next/static/a.js', '/auth/google.svg']) {
      expect(matcher.test(path)).toBe(false)
    }
  })
})

describe('language helpers', () => {
  test('stripLocale removes only a leading language', () => {
    expect(stripLocale('/en/login')).toBe('/login')
    expect(stripLocale('/vi')).toBe('/')
    expect(stripLocale('/login')).toBe('/login')
    expect(stripLocale('/english')).toBe('/english')
  })

  test('only runtime pages get a language prefix', () => {
    expect(localizedDemoSrc('/runtime/stone-skip', 'en')).toBe('/en/runtime/stone-skip')
    expect(localizedDemoSrc('/runtime/demo/index.html', 'en')).toBe('/runtime/demo/index.html')
  })
})
