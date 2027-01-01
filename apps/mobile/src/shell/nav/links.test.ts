import { describe, expect, test } from 'bun:test'

import { linkTarget } from './links'

describe('app links', () => {
  test('email links open their page', () => {
    expect(linkTarget('luva://reset-password?token=abc')).toEqual({
      route: { name: 'reset', token: 'abc' },
    })
    expect(linkTarget('luva://reset-password?error=INVALID_TOKEN')).toEqual({
      route: { name: 'reset', token: null },
    })
    expect(linkTarget('luva://verify-email/success')).toEqual({
      route: { name: 'verify', ok: true },
    })
  })

  test('the addresses of the website open the same page', () => {
    expect(linkTarget('luva://')).toEqual({ tab: 'explore' })
    expect(linkTarget('luva://components')).toEqual({ tab: 'catalog' })
    expect(linkTarget('luva://components?open=stone-skip')).toEqual({ component: 'stone-skip' })
    expect(linkTarget('luva://pricing/')).toEqual({ route: { name: 'pricing' } })
    expect(linkTarget('luva://chat')).toEqual({ chat: true })
    expect(linkTarget('luva://community/new')).toEqual({ compose: true })
    expect(linkTarget('luva://legal#privacy')).toEqual({
      route: { name: 'legal', section: 'privacy' },
    })
    expect(linkTarget('luva://community/threads/t1')).toEqual({
      route: { name: 'thread', id: 't1' },
    })
  })

  test('an unknown address opens the 404 page', () => {
    expect(linkTarget('luva://stone-skp')).toEqual({
      route: { name: 'not-found', path: '/stone-skp' },
    })
  })

  test('links of other schemes and of the dev tools are ignored', () => {
    expect(linkTarget('https://luva.test/reset-password?token=abc')).toBeNull()
    expect(linkTarget('luva://expo-development-client/?url=x')).toBeNull()
  })
})
