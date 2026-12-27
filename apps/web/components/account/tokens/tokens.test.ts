import { expect, test } from 'bun:test'
import type { PatItem } from '@marketplace/shared'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMockTokenSource } from '../../../features/tokens/token-source'
import { TokenCreateForm } from './token-create-form'
import { TokenList } from './token-list'
import { TokenReveal } from './token-reveal'

const inLocale = (locale: 'vi' | 'en', node: ReactNode) =>
  createElement(LocaleProvider, { locale } as ComponentProps<typeof LocaleProvider>, node)

const token = (extra: Partial<PatItem>): PatItem => ({
  id: crypto.randomUUID(),
  name: 'CI',
  tokenPrefix: 'cmp_pat_ab12',
  expiresAt: null,
  lastUsedAt: null,
  revokedAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  ...extra,
})

const source = createMockTokenSource()

test('the list shows prefix, state and a revoke button only for tokens still usable', () => {
  const html = renderToStaticMarkup(
    inLocale(
      'en',
      createElement(TokenList, {
        items: [
          token({ name: 'Laptop' }),
          token({ name: 'Old', revokedAt: '2026-12-02T00:00:00.000Z' }),
          token({ name: 'Stale', expiresAt: '2026-12-02T00:00:00.000Z' }),
        ],
        source,
        onRevoked: () => {},
      }),
    ),
  )

  expect(html).toContain('cmp_pat_ab12…')
  expect(html).toContain('Active')
  expect(html).toContain('Revoked')
  expect(html).toContain('Expired')
  expect(html).toContain('Revoke token Laptop')
  expect(html).toContain('Revoke token Stale')
  expect(html).not.toContain('Revoke token Old')
  expect(html).toContain('Never used')
})

test('an empty list says so in both languages', () => {
  const list = createElement(TokenList, { items: [], source, onRevoked: () => {} })
  expect(renderToStaticMarkup(inLocale('vi', list))).toContain('Bạn chưa có token nào.')
  expect(renderToStaticMarkup(inLocale('en', list))).toContain('You have no tokens yet.')
})

test('a new token is shown in full once, with a copy button and a warning', () => {
  const html = renderToStaticMarkup(
    inLocale('vi', createElement(TokenReveal, { token: 'cmp_pat_full_secret', onDone: () => {} })),
  )

  expect(html).toContain('value="cmp_pat_full_secret"')
  expect(html).toContain('Sao chép token')
  expect(html).toContain('Bạn sẽ không xem lại được nó.')
})

test('the create form asks for a name and offers the expiry choices', () => {
  const html = renderToStaticMarkup(
    inLocale('en', createElement(TokenCreateForm, { source, onCreated: () => {} })),
  )

  expect(html).toContain('Token name')
  expect(html).toContain('30 days')
  expect(html).toContain('365 days')
  expect(html).toContain('Never expires')
  expect(html).toContain('Create token')
})
