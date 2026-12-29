import { describe, expect, test } from 'bun:test'
import { AUTH_LINK_TTL_MINUTES, type AuthEmailKind, emailLocale } from './email-copy'
import { renderAuthEmail } from './email-template'

const URL_WITH_TOKEN = 'https://luva.test/api/auth/verify-email?token=abc&callbackURL=%2Fx'
const KINDS: AuthEmailKind[] = ['verification', 'password-reset']

const render = (kind: AuthEmailKind, locale: 'vi' | 'en' = 'vi', name: string | null = 'An') =>
  renderAuthEmail({ kind, user: { email: 'an@luva.test', name }, url: URL_WITH_TOKEN, locale })

describe('renderAuthEmail', () => {
  test.each(KINDS)('%s attaches exactly the pictures its HTML shows', (kind) => {
    const { html, attachments } = render(kind)
    const shown = [...html.matchAll(/src="cid:([^"]+)"/g)].map((match) => match[1] ?? '')
    expect(attachments.map((file) => file.content_id).sort()).toEqual([...new Set(shown)].sort())
    expect(attachments.every((file) => file.content.length > 0)).toBe(true)
  })

  test.each(KINDS)('%s carries the link, its lifetime and a dark theme', (kind) => {
    const { html, text } = render(kind)
    expect(html).toContain(URL_WITH_TOKEN.replace('&', '&amp;'))
    expect(text).toContain(URL_WITH_TOKEN)
    expect(text).toContain(`${AUTH_LINK_TTL_MINUTES} phút`)
    expect(html).toContain('prefers-color-scheme:dark')
    expect(html).toContain('href="https://luva.test/legal#privacy"')
  })

  test('is written in the language of the web', () => {
    expect(render('verification', 'vi').subject).toBe('Xác minh email tài khoản Luva UI')
    const english = render('verification', 'en')
    expect(english.subject).toBe('Verify your Luva UI email')
    expect(english.html).toContain('<html lang="en">')
    expect(english.html).not.toMatch(/[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i)
  })

  test('escapes the name and greets without one', () => {
    expect(render('verification', 'vi', '<b>x</b>').html).not.toContain('<b>x</b>')
    expect(render('verification', 'vi', null).text).toContain('Chào bạn,')
  })
})

test('the web language cookie picks the email language, Vietnamese otherwise', () => {
  expect(emailLocale('a=1; luva-locale=en; b=2')).toBe('en')
  expect(emailLocale('luva-locale=vi')).toBe('vi')
  expect(emailLocale('not-luva-locale=en')).toBe('vi')
  expect(emailLocale(undefined)).toBe('vi')
})
