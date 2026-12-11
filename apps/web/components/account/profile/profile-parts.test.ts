import { describe, expect, test } from 'bun:test'
import type { AuthUser } from '@marketplace/shared'
import { type ComponentProps, createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LocaleProvider } from '../../../i18n/client'
import { ProfileHero } from './profile-hero'
import { profileInitials, safeAvatarUrl } from './profile-initials'
import { ProfileSettings } from './profile-settings'

const user: AuthUser = {
  id: 'u1',
  name: 'Văn Đào',
  email: 'van@example.com',
  image: null,
  emailVerified: true,
}

const render = (element: ReactElement, locale: 'vi' | 'en' = 'en') =>
  renderToStaticMarkup(
    createElement(LocaleProvider, { locale } as ComponentProps<typeof LocaleProvider>, element),
  )

describe('profile initials and photo', () => {
  test('first and last word of the name, or the email', () => {
    expect(profileInitials('Văn Đào', 'van@example.com')).toBe('VĐ')
    expect(profileInitials('  long  ', 'x@y.z')).toBe('L')
    expect(profileInitials('Nguyễn Tú Minh Long', 'x@y.z')).toBe('NL')
    expect(profileInitials('', 'van@example.com')).toBe('V')
  })

  test('only an https photo is used', () => {
    expect(safeAvatarUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png')
    expect(safeAvatarUrl('http://cdn.example.com/a.png')).toBeNull()
    expect(safeAvatarUrl('javascript:alert(1)')).toBeNull()
    expect(safeAvatarUrl('not a url')).toBeNull()
    expect(safeAvatarUrl(null)).toBeNull()
  })
})

describe('profile hero', () => {
  test('shows initials, name, email, verification and plan', () => {
    const html = render(createElement(ProfileHero, { user, plan: 'pro' }))
    expect(html).toContain('VĐ')
    expect(html).toContain('Văn Đào')
    expect(html).toContain('van@example.com')
    expect(html).toContain('Verified')
    expect(html).toContain('Pro')
    expect(html).not.toContain('<img')
  })

  test('shows the photo instead of initials, and no plan while it loads', () => {
    const html = render(
      createElement(ProfileHero, {
        user: { ...user, image: 'https://cdn.example.com/a.png', emailVerified: false },
        plan: null,
      }),
    )
    expect(html).toContain('src="https://cdn.example.com/a.png"')
    expect(html).toContain('Not verified')
    expect(html).not.toContain('>Pro<')
    expect(html).not.toContain('>Free<')
  })

  test('is worded in Vietnamese', () => {
    const html = render(createElement(ProfileHero, { user, plan: 'free' }), 'vi')
    expect(html).toContain('Đã xác minh')
    expect(html).toContain('Free')
  })
})

describe('profile settings', () => {
  test('shows name and email read-only, and links to security', () => {
    const html = render(createElement(ProfileSettings, { user }))
    expect(html).toContain('Account settings')
    expect(html).toContain('value="Văn Đào"')
    expect(html).toContain('value="van@example.com"')
    expect(html.match(/readOnly|readonly/g)?.length).toBe(2)
    expect(html).toContain('href="/account/security"')
  })
})
