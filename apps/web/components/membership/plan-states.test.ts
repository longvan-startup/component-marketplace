import { expect, test } from 'bun:test'
import type { Membership } from '@marketplace/shared'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MembershipCard } from '../account/membership/membership-card'
import { FreeAction, ProAction } from '../pricing/plan-actions'
import { MembershipContext, type MembershipView } from './membership-provider'

type State = Partial<{
  view: MembershipView
  busy: 'checkout' | 'cancel' | null
  error: Parameters<typeof renderWith>[2]
}>

const END = '2027-01-06T13:35:32.606Z'
const ready = (membership: Membership): MembershipView => ({ kind: 'ready', membership })
const free = ready({ plan: 'free' })
const pro = ready({ plan: 'pro', status: 'active', currentPeriodEnd: END, provider: 'mock' })
const canceled = ready({ plan: 'pro', status: 'canceled', currentPeriodEnd: END, provider: 'mock' })

function renderWith(
  element: ReactElement,
  state: State,
  error:
    | 'unauthenticated'
    | 'checkout-closed'
    | 'plan-conflict'
    | 'no-subscription'
    | 'failed'
    | null,
  locale: 'vi' | 'en' = 'en',
) {
  const value = {
    view: state.view ?? ({ kind: 'loading' } as MembershipView),
    busy: state.busy ?? null,
    error,
    checkout: async () => {},
    cancel: async () => {},
    reload: async () => {},
  }
  return renderToStaticMarkup(
    createElement(
      LocaleProvider,
      { locale } as ComponentProps<typeof LocaleProvider>,
      createElement(MembershipContext.Provider, { value }, element),
    ),
  )
}
const pricing = (element: ReactElement, state: State, error: State['error'] = null) =>
  renderWith(element, state, error)

test('a guest is sent to sign up on Free and to sign in on Pro', () => {
  const signedOut = { view: { kind: 'signed-out' } as MembershipView }
  const freeHtml = pricing(createElement(FreeAction), signedOut)
  expect(freeHtml).toContain('href="/register"')
  const proHtml = pricing(createElement(ProAction), signedOut)
  expect(proHtml).toContain('href="/login"')
  expect(proHtml).toContain('Sign in to use Pro')
})

test('a Free user sees the current plan on Free and an upgrade on Pro', () => {
  expect(pricing(createElement(FreeAction), { view: free })).toContain('Current plan')
  const html = pricing(createElement(ProAction), { view: free })
  expect(html).toContain('Upgrade to Pro')
  expect(html).toContain('A simulation, no real charge.')
  expect(html).not.toContain('disabled=""')
})

test('the upgrade button refuses a second click while the call runs', () => {
  const html = pricing(createElement(ProAction), { view: free, busy: 'checkout' })
  expect(html).toContain('Upgrading…')
  expect(html).toContain('disabled=""')
})

test('a Pro user sees the plan and its end date, and nothing to buy', () => {
  expect(pricing(createElement(FreeAction), { view: pro })).toContain('Included in Pro')
  const html = pricing(createElement(ProAction), { view: pro })
  expect(html).toContain('Current plan · Pro until Jan 6, 2027')
  expect(html).not.toContain('Upgrade to Pro')
})

test('a canceled plan says how long it lasts and offers nothing to press', () => {
  const html = pricing(createElement(ProAction), { view: canceled })
  expect(html).toContain('Canceled, active until Jan 6, 2027')
  expect(html).not.toContain('<button')
  expect(html).not.toContain('Upgrade to Pro')
})

test('a closed checkout keeps the old "payments not open" line', () => {
  const html = pricing(createElement(ProAction), { view: free }, 'checkout-closed')
  expect(html).toContain('Payments not open')
  expect(html).not.toContain('Upgrade to Pro')
})

test('a failed upgrade says what went wrong', () => {
  expect(pricing(createElement(ProAction), { view: free }, 'plan-conflict')).toContain(
    'billing cycle',
  )
  expect(pricing(createElement(ProAction), { view: free }, 'unauthenticated')).toContain(
    'Sign in again',
  )
  expect(pricing(createElement(ProAction), { view: free }, 'failed')).toContain(
    'did not go through',
  )
})

test('the pricing buttons read in Vietnamese too', () => {
  const html = renderWith(createElement(ProAction), { view: free }, null, 'vi')
  expect(html).toContain('Nâng cấp lên Pro')
  expect(html).toContain('Bản mô phỏng, không thu tiền thật.')
})

test('the account card shows nothing to a guest', () => {
  expect(pricing(createElement(MembershipCard), { view: { kind: 'signed-out' } })).toBe('')
})

test('the account card sends a Free user to the plans', () => {
  const html = pricing(createElement(MembershipCard), { view: free })
  expect(html).toContain('You are on the Free plan.')
  expect(html).toContain('href="/pricing"')
  expect(html).not.toContain('Cancel Pro plan')
})

test('the account card lets a Pro user cancel and says the plan is a simulation', () => {
  const html = pricing(createElement(MembershipCard), { view: pro })
  expect(html).toContain('Pro until Jan 6, 2027')
  expect(html).toContain('Cancel Pro plan')
  expect(html).toContain('A simulation, no real charge.')
})

test('a canceled plan has no cancel button on the account card', () => {
  const html = pricing(createElement(MembershipCard), { view: canceled })
  expect(html).toContain('Canceled, active until Jan 6, 2027')
  expect(html).toContain('The plan is canceled and will not renew.')
  expect(html).not.toContain('Cancel Pro plan')
})

test('the account card offers a retry when the plan cannot load', () => {
  const html = pricing(createElement(MembershipCard), { view: { kind: 'unavailable' } })
  expect(html).toContain('Your plan could not load.')
  expect(html).toContain('Try again')
})
