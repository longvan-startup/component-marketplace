/** Emails about the Pro plan: activated, and canceled at the end of the period (#505). */
import type { MembershipBillingInterval } from '@marketplace/shared'
import { deliverEmail, type EmailEnvironment } from '../auth/email'
import { type EmailLocale, emailLocale } from '../auth/email-copy'
import { HERO_PRO_BASE64 } from '../auth/email-images'
import { type EmailUser, renderEmail } from '../auth/email-template'
import { type MembershipEmailKind, PLAN_COPY } from './email-copy'

type PlanInput = {
  kind: MembershipEmailKind
  user: EmailUser
  /** ISO date the current period ends. */
  currentPeriodEnd: string
  interval?: MembershipBillingInterval
}

export type MembershipEmailSender = (
  input: PlanInput & { cookie: string | undefined },
) => Promise<void>

/** Which page of the web app the button opens. */
const PAGES: Record<MembershipEmailKind, string> = {
  'pro-activated': '/components',
  'pro-canceled': '/account',
}

export function renderMembershipEmail(input: PlanInput & { siteUrl: string; locale: EmailLocale }) {
  const { kind, user, currentPeriodEnd, interval, siteUrl, locale } = input
  const { copy, hint } = PLAN_COPY[locale][kind]
  /* the server runs in UTC; the plan day is the one in Vietnam */
  const date = new Date(currentPeriodEnd).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  return renderEmail({
    copy: copy(date, interval),
    hint,
    hero: HERO_PRO_BASE64,
    user,
    url: new URL(PAGES[kind], siteUrl).href,
    locale,
  })
}

/** Creates the sender of plan emails. It never throws: the plan has already changed when
 * the email goes out, so a mail failure must not turn that into an error for the user.
 * @param env Runtime mode, Resend credentials and the public URL of the site.
 * @param fetchImpl HTTP transport, injectable for tests.
 */
export function createMembershipEmailSender(
  env: EmailEnvironment & { BETTER_AUTH_URL?: string },
  fetchImpl: typeof fetch = fetch,
): MembershipEmailSender {
  return async ({ cookie, ...input }) => {
    if (env.NODE_ENV !== 'production') {
      console.log(`[dev] ${input.kind} email for ${input.user.email}`)
      return
    }
    try {
      if (!env.BETTER_AUTH_URL) throw new Error('The site URL is not configured')
      const locale = emailLocale(cookie)
      const content = renderMembershipEmail({ ...input, siteUrl: env.BETTER_AUTH_URL, locale })
      await deliverEmail(env, fetchImpl, input.kind, input.user.email, content)
    } catch (error) {
      console.error('[membership-email] not sent', {
        kind: input.kind,
        reason: error instanceof Error ? error.message : 'unknown',
      })
    }
  }
}
