import { describe, expect, test } from 'bun:test'
import type { AuthUser } from '@marketplace/shared'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { profileInitials, safeAvatarUrl } from '@marketplace/web-kit/session/profile-initials'
import { type ComponentProps, createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProfileHero } from './profile-hero'
import { nameProblem } from './profile-name-field'
import { ProfileSettings } from './profile-settings'

const user: AuthUser = {
  id: 'u1',
  name: 'Văn Đào',
  email: 'van@example.com',
  image: null,
  emailVerified: true,
}

const live = { apiMode: 'mock' as const, onUserChange: () => {} }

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
    const html = render(createElement(ProfileHero, { user, plan: 'pro', ...live }))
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
        ...live,
      }),
    )
    expect(html).toContain('src="https://cdn.example.com/a.png"')
    expect(html).toContain('Not verified')
    expect(html).not.toContain('>Pro<')
    expect(html).not.toContain('>Free<')
  })

  test('is worded in Vietnamese', () => {
    const html = render(createElement(ProfileHero, { user, plan: 'free', ...live }), 'vi')
    expect(html).toContain('Đã xác minh')
    expect(html).toContain('Free')
  })
})

describe('profile settings', () => {
  test('the name is editable, the email is not, and security is linked', () => {
    const html = render(createElement(ProfileSettings, { user, ...live }))
    expect(html).toContain('Account settings')
    expect(html).toContain('value="Văn Đào"')
    expect(html).toContain('autoComplete="name"')
    expect(html).toContain('value="van@example.com"')
    expect(html.match(/readOnly|readonly/g)?.length).toBe(1)
    // the save button only shows once the name changes
    expect(html).not.toContain('Save name')
    expect(html).toContain('href="/account/security"')
  })

  test('a name must be 1 to 100 characters once trimmed', () => {
    expect(nameProblem('  Văn  ')).toBeNull()
    expect(nameProblem('   ')).toBe('empty')
    expect(nameProblem('a'.repeat(100))).toBeNull()
    expect(nameProblem('a'.repeat(101))).toBe('too-long')
  })
})

describe('profile avatar', () => {
  test('the avatar is a button that opens the photo editor', () => {
    const html = render(createElement(ProfileHero, { user, plan: 'pro', ...live }))
    expect(html).toContain('aria-label="Change profile photo"')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).not.toContain('<dialog')
  })
})
