import { expect, test } from 'bun:test'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { RestrictedNotice } from '../demo/demo-source-files'
import { InstallCommand, InstallCommandView } from './install-command'

const inLocale = (locale: 'vi' | 'en', node: ReactNode) =>
  createElement(LocaleProvider, { locale } as ComponentProps<typeof LocaleProvider>, node)

const free = MOCK_COMPONENTS.find((item) => item.accessTier === 'free')
const pro = MOCK_COMPONENTS.find((item) => item.accessTier === 'pro')
if (!free || !pro) throw new Error('Expected a Free and a Pro component in the fixture')

test('a Free component shows one shadcn command with its item URL', () => {
  const html = renderToStaticMarkup(
    inLocale(
      'vi',
      createElement(InstallCommandView, { item: free, apiUrl: 'https://api.luva.test' }),
    ),
  )
  expect(html).toContain(`npx shadcn@latest add https://api.luva.test/r/${free.slug}.json`)
  expect(html).toContain('Sao chép lệnh cài')
  expect(html).not.toContain('LUVA_TOKEN')
})

test('a Pro component shows the registry config and the named command, never a token value', () => {
  const html = renderToStaticMarkup(
    inLocale(
      'en',
      createElement(InstallCommandView, { item: pro, apiUrl: 'https://api.luva.test' }),
    ),
  )
  // biome-ignore lint/suspicious/noTemplateCurlyInString: the literal placeholder is what the user types into components.json
  expect(html).toContain('Bearer ${LUVA_TOKEN}')
  expect(html).toContain('https://api.luva.test/r/{name}.json')
  expect(html).toContain(`npx shadcn@latest add @luva/${pro.slug}`)
  expect(html).toContain('href="/account/security"')
  expect(html).not.toContain('cmp_pat_')
})

test('mock catalog mode shows no install command', () => {
  const html = renderToStaticMarkup(
    inLocale('en', createElement(InstallCommand, { item: free, sourceMode: 'mock' })),
  )
  expect(html).toBe('')
})

test('a refused Pro source tells the user to sign in on 401 and to get a plan on 403', () => {
  const signedOut = renderToStaticMarkup(
    inLocale('en', createElement(RestrictedNotice, { reason: 'unauthenticated' })),
  )
  expect(signedOut).toContain('Sign in to view the source')
  expect(signedOut).toContain('href="/login"')

  const noPlan = renderToStaticMarkup(
    inLocale('vi', createElement(RestrictedNotice, { reason: 'membership-required' })),
  )
  expect(noPlan).toContain('chưa có gói Pro')
  expect(noPlan).toContain('href="/pricing"')
})
