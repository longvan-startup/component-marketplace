import { AuthRequestError } from '@marketplace/web-kit/session/auth-source'

/** Keys of the sign-in messages, so the page shows them in its own language. */
export type SignInFailure = 'wrongCredentials' | 'notVerified' | 'tooManyTries' | 'genericError'
export type SignInErrors = {
  email?: 'emailMissing' | 'emailInvalid'
  password?: 'passwordMissing'
}

/* Loose on purpose: something before and after one "@", and a dot in the domain. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Catches empty fields and typos before a request is sent; the API checks everything. */
export function checkSignIn(email: string, password: string): SignInErrors {
  const address = email.trim()
  return {
    email: !address ? 'emailMissing' : EMAIL_PATTERN.test(address) ? undefined : 'emailInvalid',
    password: password ? undefined : 'passwordMissing',
  }
}

/** Matches Better Auth's machine-readable code, never its wording. */
export function signInFailure(error: unknown): SignInFailure {
  if (!(error instanceof AuthRequestError)) return 'genericError'
  if (error.code === 'INVALID_EMAIL_OR_PASSWORD' || error.code === 'INVALID_EMAIL') {
    return 'wrongCredentials'
  }
  if (error.code === 'EMAIL_NOT_VERIFIED') return 'notVerified'
  return error.status === 429 ? 'tooManyTries' : 'genericError'
}
