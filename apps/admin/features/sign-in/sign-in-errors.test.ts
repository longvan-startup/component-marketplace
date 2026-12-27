import { expect, test } from 'bun:test'
import { AuthRequestError } from '@marketplace/web-kit/session/auth-source'
import { checkSignIn, signInFailure } from './sign-in-errors'

test('empty fields and typos are caught before a request', () => {
  expect(checkSignIn(' ', '')).toEqual({ email: 'emailMissing', password: 'passwordMissing' })
  expect(checkSignIn('admin@luva', 'x').email).toBe('emailInvalid')
  expect(checkSignIn(' admin@luva.dev ', 'x')).toEqual({ email: undefined, password: undefined })
})

test('API errors map to messages by code or status', () => {
  const failure = (status: number, code?: string) =>
    signInFailure(new AuthRequestError(status, 'text', code))
  expect(failure(401, 'INVALID_EMAIL_OR_PASSWORD')).toBe('wrongCredentials')
  expect(failure(403, 'EMAIL_NOT_VERIFIED')).toBe('notVerified')
  expect(failure(429)).toBe('tooManyTries')
  expect(failure(403, 'INVALID_ORIGIN')).toBe('genericError')
  expect(signInFailure(new Error('offline'))).toBe('genericError')
})
