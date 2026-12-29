import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import type { DatabaseHandle } from '@marketplace/db'
import express, { type RequestHandler } from 'express'
import { createMembershipEmailSender, renderMembershipEmail } from './email'
import type { MembershipEmailKind } from './email-copy'
import { registerMembershipRoutes } from './routes'

const KINDS: MembershipEmailKind[] = ['pro-activated', 'pro-canceled']
const user = { email: 'an@luva.test', name: 'An' }
const siteUrl = 'https://luva.test/api/auth'
/* still 28 January in UTC, already the 29th in Vietnam */
const currentPeriodEnd = '2027-01-28T20:00:00.000Z'

const render = (kind: MembershipEmailKind, locale: 'vi' | 'en' = 'vi') =>
  renderMembershipEmail({ kind, user, currentPeriodEnd, interval: 'year', siteUrl, locale })

describe('renderMembershipEmail', () => {
  test.each(KINDS)('%s names the last day of the plan and attaches its pictures', (kind) => {
    const { html, text, attachments } = render(kind)
    expect(text).toContain('29 thg 1, 2027')
    const shown = [...html.matchAll(/src="cid:([^"]+)"/g)].map((match) => match[1] ?? '')
    expect(attachments.map((file) => file.content_id).sort()).toEqual([...new Set(shown)].sort())
  })

  test('opens the page that matches the change', () => {
    expect(render('pro-activated').html).toContain('href="https://luva.test/components"')
    expect(render('pro-canceled').html).toContain('href="https://luva.test/account"')
  })

  test('says that no money was taken and which interval was picked', () => {
    expect(render('pro-activated').text).toContain('không thu tiền thật')
    expect(render('pro-activated').text).toContain('theo năm')
    expect(render('pro-activated', 'en').text).toContain('yearly')
  })

  test.each(KINDS)('%s is fully English for an English reader', (kind) => {
    expect(render(kind, 'en').html).not.toMatch(/[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i)
  })
})

describe('createMembershipEmailSender', () => {
  const env = {
    NODE_ENV: 'production' as const,
    RESEND_API_KEY: 'test-key',
    AUTH_EMAIL_FROM: 'no-reply@luva.test',
    BETTER_AUTH_URL: siteUrl,
  }
  const input = { kind: 'pro-canceled' as const, user, currentPeriodEnd, cookie: 'luva-locale=en' }
  const errors = spyOn(console, 'error').mockImplementation(() => {})
  afterEach(() => errors.mockClear())

  test('sends one email in the language of the web', async () => {
    const sent: { to: string[]; subject: string }[] = []
    const send = createMembershipEmailSender(env, (async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)))
      return new Response('{}')
    }) as unknown as typeof fetch)
    await send(input)
    expect(sent.map(({ to, subject }) => ({ to, subject }))).toEqual([
      { to: ['an@luva.test'], subject: 'Your Luva UI Pro plan will not renew' },
    ])
  })

  test('swallows a failure and logs it without the recipient', async () => {
    const refuse = (async () => new Response('', { status: 500 })) as unknown as typeof fetch
    await createMembershipEmailSender(env, refuse)(input)
    await createMembershipEmailSender({ ...env, RESEND_API_KEY: undefined }, refuse)(input)
    expect(errors).toHaveBeenCalled()
    expect(JSON.stringify(errors.mock.calls)).not.toContain('an@luva.test')
  })
})

test('the routes email once per real change and keep `changed` out of the response', async () => {
  /* one subscription row, behind just enough of the query builder for the service */
  let row: Record<string, unknown> | undefined
  const rows = () => (row ? [{ ...row }] : [])
  const orderBy = () => ({ limit: async () => rows() })
  const db = {
    select: () => ({ from: () => ({ where: () => ({ for: async () => rows(), orderBy }) }) }),
    insert: () => ({
      values: async (values: object) => {
        row = { id: 'sub-1', ...values }
      },
    }),
    update: () => ({
      set: (values: object) => ({
        where: () => {
          row = { ...row, ...values }
          return { returning: async () => [{ id: 'sub-1' }] }
        },
      }),
    }),
    transaction: async (run: (tx: unknown) => unknown) => run(db),
  }
  const sent: string[] = []
  const guard: RequestHandler = (req, _res, next) => {
    req.authSession = { user: { id: 'user-1', ...user } } as typeof req.authSession
    next()
  }
  const app = express().use(express.json())
  registerMembershipRoutes(app, {
    membershipGuard: [guard],
    requireDb: () => ({ db }) as unknown as DatabaseHandle,
    redisHandle: undefined,
    mockCheckoutEnabled: true,
    now: () => new Date('2026-12-29T00:00:00.000Z'),
    sendEmail: async ({ kind, interval }) => {
      sent.push(interval ? `${kind}:${interval}` : kind)
    },
  })
  const server = app.listen(0)
  const { port } = server.address() as { port: number }
  const post = async (path: string) => {
    const res = await fetch(`http://127.0.0.1:${port}/membership/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ provider: 'mock', interval: 'month' }),
    })
    expect(res.status).toBe(200)
    expect(Object.keys((await res.json()) as object).sort()).toEqual(['currentPeriodEnd', 'status'])
  }
  try {
    for (const path of ['checkout', 'checkout', 'cancel', 'cancel', 'checkout']) await post(path)
  } finally {
    server.close()
  }
  expect(sent).toEqual(['pro-activated:month', 'pro-canceled', 'pro-activated:month'])
})
