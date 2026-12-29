/**
 * Sign-in, sign-up, password and profile calls, the same contract as the web.
 * The demo source stands in while the app is developed without an API.
 */
import {
  type AuthUser,
  changePasswordResponseSchema,
  getSessionResponseSchema,
  requestPasswordResetResponseSchema,
  resendVerificationEmailResponseSchema,
  resetPasswordResponseSchema,
  revokeSessionsResponseSchema,
  type SocialProvider,
  signInEmailResponseSchema,
  signInSocialResponseSchema,
  signOutResponseSchema,
  signUpEmailResponseSchema,
  updateUserRequestSchema,
  updateUserResponseSchema,
} from '@marketplace/shared'

import { ApiClientError, type ApiOptions, apiGet, apiMutate } from '../http/api-client'
import { holdSession } from '../http/session-cookie'

export type ApiMode = 'live' | 'demo'

export interface AuthSource {
  signIn(email: string, password: string): Promise<AuthUser>
  /** Resolves the page to open in the system browser, which ends at `returnUrl`. */
  signInSocial(provider: SocialProvider, returnUrl: string): Promise<string>
  signUp(input: { name: string; email: string; password: string }): Promise<void>
  getSession(): Promise<AuthUser | null>
  signOut(): Promise<void>
  changePassword(currentPassword: string, newPassword: string): Promise<void>
  signOutEverywhere(): Promise<void>
  requestPasswordReset(email: string): Promise<void>
  resetPassword(token: string, newPassword: string): Promise<void>
  resendVerificationEmail(email: string): Promise<void>
  updateUser(input: { name?: string; image?: null }): Promise<void>
}

/** Links in emails open the website, never another host. */
export function createHttpAuthSource(options: ApiOptions, webUrl: string): AuthSource {
  const post = (path: string, body: unknown) => apiMutate(`/api/auth${path}`, body, options)
  const signOut = async () => {
    const reply = signOutResponseSchema.parse(await post('/sign-out', {}))
    if (!reply.success) throw new ApiClientError('/sign-out', 502, 'Sign-out was not confirmed')
    holdSession(null)
  }
  return {
    signIn: async (email, password) => {
      /* the cookie jar takes over from an earlier browser sign-in */
      holdSession(null)
      /* an unverified account gets a new link, which ends on this page */
      const body = { email, password, callbackURL: `${webUrl}/verify-email/success` }
      return signInEmailResponseSchema.parse(await post('/sign-in/email', body)).user
    },
    signInSocial: async (provider, returnUrl) => {
      const reply = await post('/sign-in/social', {
        provider,
        callbackURL: returnUrl,
        newUserCallbackURL: returnUrl,
        errorCallbackURL: returnUrl,
        disableRedirect: true,
      })
      /* the API checks a cookie when the provider returns, and only this page can set it
         in the browser */
      const page = encodeURIComponent(signInSocialResponseSchema.parse(reply).url)
      const base = options.baseUrl.replace(/\/$/, '')
      return `${base}/api/auth/expo-authorization-proxy?authorizationURL=${page}`
    },
    signUp: async (input) => {
      const body = { ...input, callbackURL: `${webUrl}/verify-email/success` }
      signUpEmailResponseSchema.parse(await post('/sign-up/email', body))
    },
    getSession: async () => {
      const reply = getSessionResponseSchema.parse(await apiGet('/api/auth/get-session', options))
      if (!reply) holdSession(null)
      return reply?.user ?? null
    },
    signOut,
    changePassword: async (currentPassword, newPassword) => {
      const body = { currentPassword, newPassword, revokeOtherSessions: true }
      const reply = changePasswordResponseSchema.parse(await post('/change-password', body))
      if (reply.token === null) {
        throw new ApiClientError('/change-password', 502, 'Session replacement was not confirmed')
      }
    },
    signOutEverywhere: async () => {
      const reply = revokeSessionsResponseSchema.parse(await post('/revoke-sessions', {}))
      if (!reply.status) {
        throw new ApiClientError('/revoke-sessions', 502, 'Session revocation was not confirmed')
      }
      /* the sessions are gone already; this only drops the stale cookie */
      await signOut().catch(() => undefined)
    },
    requestPasswordReset: async (email) => {
      const body = { email, redirectTo: `${webUrl}/reset-password` }
      requestPasswordResetResponseSchema.parse(await post('/request-password-reset', body))
    },
    resetPassword: async (token, newPassword) => {
      resetPasswordResponseSchema.parse(await post('/reset-password', { token, newPassword }))
    },
    resendVerificationEmail: async (email) => {
      const body = { email, callbackURL: `${webUrl}/verify-email/success` }
      resendVerificationEmailResponseSchema.parse(await post('/send-verification-email', body))
    },
    updateUser: async (input) => {
      const reply = await post('/update-user', updateUserRequestSchema.parse(input))
      if (!updateUserResponseSchema.parse(reply).status) {
        throw new ApiClientError('/update-user', 502, 'Profile update was not confirmed')
      }
    },
  }
}

const demoUser = (email: string, name: string): AuthUser => ({
  id: 'demo-user',
  email,
  name,
  image: null,
  emailVerified: true,
  role: 'user',
})

/** 'wrong' as password and 'expired' as token fail, to see the error states. */
export function createDemoAuthSource(): AuthSource {
  let user: AuthUser | null = null
  const done = async () => undefined
  return {
    signIn: async (email, password) => {
      if (password === 'wrong') {
        throw new ApiClientError('/sign-in', 401, 'Invalid', 'INVALID_EMAIL_OR_PASSWORD')
      }
      user = demoUser(email, 'Luva Tester')
      return user
    },
    signInSocial: async () => {
      throw new ApiClientError('/sign-in/social', 404, 'Not found', 'PROVIDER_NOT_FOUND')
    },
    signUp: done,
    getSession: async () => user,
    signOut: async () => {
      user = null
    },
    changePassword: async (current) => {
      if (current === 'wrong') {
        throw new ApiClientError('/change-password', 400, 'Invalid', 'INVALID_PASSWORD')
      }
    },
    signOutEverywhere: async () => {
      user = null
    },
    requestPasswordReset: done,
    resetPassword: async (token) => {
      if (token === 'expired') {
        throw new ApiClientError('/reset-password', 400, 'Invalid token', 'INVALID_TOKEN')
      }
    },
    resendVerificationEmail: done,
    updateUser: async (input) => {
      const body = updateUserRequestSchema.parse(input)
      if (user) user = { ...user, ...body }
    },
  }
}
