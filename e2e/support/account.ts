import { readFileSync } from 'node:fs'
import { type BrowserContext, expect } from '@playwright/test'
import { messagesFor } from '../../apps/web/i18n/messages'
import { API_LOG } from './stack'

/** The web app's own Vietnamese text, so a copy change does not break the tests. */
export const text = messagesFor('vi')

export const PASSWORD = 'e2e-password-123'

export function newEmail(name: string): string {
  return `${name}-${crypto.randomUUID().slice(0, 8)}@e2e.test`
}

/** Waits for the verification link that the API logs instead of emailing. */
export async function verificationLink(email: string): Promise<string> {
  let link: string | undefined
  await expect
    .poll(() => {
      const line = readFileSync(API_LOG, 'utf8')
        .split('\n')
        .findLast((entry) => entry.includes(`verification link for ${email}: `))
      link = line?.split(`${email}: `)[1]?.trim()
      return link
    })
    .toBeTruthy()
  return link as string
}

/** Creates a verified account and signs `context` in to it, without the UI. */
export async function signInNewUser(context: BrowserContext, name: string): Promise<string> {
  const email = newEmail(name)
  const signUp = await context.request.post('/api/auth/sign-up/email', {
    data: { name, email, password: PASSWORD, callbackURL: '/' },
  })
  expect(signUp.ok()).toBe(true)
  // Opening the link verifies the email and sets the session cookie.
  await context.request.get(await verificationLink(email), { maxRedirects: 0 })
  return email
}
