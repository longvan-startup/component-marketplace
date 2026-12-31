/**
 * Signing in with the GitHub App of the Control Room. The token it gives can do only what
 * both the app and that person may do, and GitHub ends it after 8 hours.
 */
import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { ApiHttpError } from '../../errors'

const REQUEST_TIMEOUT_MS = 10_000
/** Used when GitHub names no end, which is a setting of the app. */
const LONGEST_MS = 8 * 60 * 60 * 1000

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive().optional(),
})
const userSchema = z.object({ id: z.number().int().positive(), login: z.string().min(1) })

export interface GitHubIdentity {
  token: string
  /** GitHub's own number of the account. A login can be renamed. */
  accountId: string
  login: string
  lastsMs: number
}

export type GitHubApp = ReturnType<typeof createGitHubApp>

export function createGitHubApp(config: {
  clientId: string
  clientSecret: string
  callbackUrl: string
  fetchImpl?: typeof fetch
}) {
  const { clientId, clientSecret, callbackUrl, fetchImpl = fetch } = config
  const failed = () => new ApiHttpError(502, 'GITHUB_UNAVAILABLE', 'GitHub sign-in did not finish')

  async function ask<T>(url: string, init: RequestInit, schema: z.ZodType<T>): Promise<T> {
    const response = await fetchImpl(url, {
      ...init,
      headers: { Accept: 'application/json', 'User-Agent': 'control-room', ...init.headers },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    }).catch(() => null)
    // A refused code is a 200 that holds an error, so the body decides.
    const parsed = schema.safeParse(response?.ok ? await response.json().catch(() => null) : null)
    if (!parsed.success) throw failed()
    return parsed.data
  }

  return {
    /** The address to send the browser to, and what must be kept until it comes back. */
    begin(switchAccount: boolean) {
      const state = randomBytes(32).toString('base64url')
      const verifier = randomBytes(32).toString('base64url')
      const url = new URL('https://github.com/login/oauth/authorize')
      url.searchParams.set('client_id', clientId)
      url.searchParams.set('redirect_uri', callbackUrl)
      url.searchParams.set('state', state)
      url.searchParams.set(
        'code_challenge',
        createHash('sha256').update(verifier).digest('base64url'),
      )
      url.searchParams.set('code_challenge_method', 'S256')
      if (switchAccount) url.searchParams.set('prompt', 'select_account')
      return { url: url.href, state, verifier }
    },

    async finish(code: string, verifier: string): Promise<GitHubIdentity> {
      const body = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
        code_verifier: verifier,
      })
      const granted = await ask(
        'https://github.com/login/oauth/access_token',
        { method: 'POST', body },
        tokenSchema,
      )
      const user = await ask(
        'https://api.github.com/user',
        { headers: { Authorization: `Bearer ${granted.access_token}` } },
        userSchema,
      )
      return {
        token: granted.access_token,
        accountId: String(user.id),
        login: user.login,
        lastsMs: Math.min((granted.expires_in ?? Number.POSITIVE_INFINITY) * 1000, LONGEST_MS),
      }
    },

    /** Ends the token on GitHub. Best effort: the cookie is removed either way. */
    async revoke(token: string): Promise<void> {
      await fetchImpl(`https://api.github.com/applications/${clientId}/token`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
          'Content-Type': 'application/json',
          'User-Agent': 'control-room',
        },
        body: JSON.stringify({ access_token: token }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }).catch(() => null)
    },
  }
}
