import { describe, expect, test } from 'bun:test'

import {
  changePasswordRequestSchema,
  requestPasswordResetRequestSchema,
  requestPasswordResetResponseSchema,
  resendVerificationEmailRequestSchema,
  resendVerificationEmailResponseSchema,
  resetPasswordCallbackErrorSchema,
  resetPasswordRequestSchema,
  resetPasswordResponseSchema,
  signInSocialRequestSchema,
  signInSocialResponseSchema,
  socialProvidersResponseSchema,
  updateUserRequestSchema,
  updateUserResponseSchema,
  verifyEmailCallbackErrorSchema,
} from './auth'

describe('requestPasswordResetRequestSchema', () => {
  test('valid email with redirectTo PASSES', () => {
    expect(
      requestPasswordResetRequestSchema.parse({
        email: 'user@example.com',
        redirectTo: 'https://example.com/reset-password',
      }),
    ).toEqual({ email: 'user@example.com', redirectTo: 'https://example.com/reset-password' })
  })

  test('redirectTo is optional', () => {
    expect(requestPasswordResetRequestSchema.parse({ email: 'user@example.com' })).toEqual({
      email: 'user@example.com',
    })
  })

  test('invalid email FAILS', () => {
    expect(requestPasswordResetRequestSchema.safeParse({ email: 'not-an-email' }).success).toBe(
      false,
    )
  })
})

describe('requestPasswordResetResponseSchema', () => {
  test('always-generic non-leaking response PASSES', () => {
    expect(
      requestPasswordResetResponseSchema.parse({
        status: true,
        message: 'If this email exists in our system, check your email for the reset link',
      }),
    ).toEqual({
      status: true,
      message: 'If this email exists in our system, check your email for the reset link',
    })
  })

  test('message is optional', () => {
    expect(requestPasswordResetResponseSchema.parse({ status: true })).toEqual({ status: true })
  })
})

describe('resetPasswordRequestSchema', () => {
  test('valid token + password PASSES', () => {
    expect(
      resetPasswordRequestSchema.parse({ token: 'abc123', newPassword: 'longenough' }),
    ).toEqual({ token: 'abc123', newPassword: 'longenough' })
  })

  test('password shorter than 8 chars FAILS (Better Auth minPasswordLength)', () => {
    expect(
      resetPasswordRequestSchema.safeParse({ token: 'abc123', newPassword: 'short' }).success,
    ).toBe(false)
  })

  test('password longer than 128 chars FAILS (Better Auth maxPasswordLength)', () => {
    expect(
      resetPasswordRequestSchema.safeParse({ token: 'abc123', newPassword: 'a'.repeat(129) })
        .success,
    ).toBe(false)
  })

  test('empty token FAILS', () => {
    expect(
      resetPasswordRequestSchema.safeParse({ token: '', newPassword: 'longenough' }).success,
    ).toBe(false)
  })
})

describe('resetPasswordResponseSchema', () => {
  test('{status: true} PASSES', () => {
    expect(resetPasswordResponseSchema.parse({ status: true })).toEqual({ status: true })
  })
})

describe('resetPasswordCallbackErrorSchema', () => {
  test('INVALID_TOKEN PASSES', () => {
    expect(resetPasswordCallbackErrorSchema.parse('INVALID_TOKEN')).toBe('INVALID_TOKEN')
  })

  test('unknown code FAILS', () => {
    expect(resetPasswordCallbackErrorSchema.safeParse('TOKEN_EXPIRED').success).toBe(false)
  })
})

describe('resendVerificationEmailRequestSchema', () => {
  test('valid email with callbackURL PASSES', () => {
    expect(
      resendVerificationEmailRequestSchema.parse({
        email: 'user@example.com',
        callbackURL: 'https://example.com/verify-email?verified=1',
      }),
    ).toEqual({
      email: 'user@example.com',
      callbackURL: 'https://example.com/verify-email?verified=1',
    })
  })

  test('callbackURL is optional', () => {
    expect(resendVerificationEmailRequestSchema.parse({ email: 'user@example.com' })).toEqual({
      email: 'user@example.com',
    })
  })

  test('invalid email FAILS', () => {
    expect(resendVerificationEmailRequestSchema.safeParse({ email: 'not-an-email' }).success).toBe(
      false,
    )
  })
})

describe('resendVerificationEmailResponseSchema', () => {
  test('{status: true} PASSES (always generic, non-leaking)', () => {
    expect(resendVerificationEmailResponseSchema.parse({ status: true })).toEqual({
      status: true,
    })
  })
})

describe('verifyEmailCallbackErrorSchema', () => {
  for (const code of ['INVALID_TOKEN', 'TOKEN_EXPIRED', 'USER_NOT_FOUND']) {
    test(`${code} PASSES`, () => {
      expect(verifyEmailCallbackErrorSchema.parse(code)).toBe(code)
    })
  }

  test('unknown code FAILS', () => {
    expect(verifyEmailCallbackErrorSchema.safeParse('SOMETHING_ELSE').success).toBe(false)
  })
})

describe('change-password contract', () => {
  test('accepts the configured password length boundaries', () => {
    expect(
      changePasswordRequestSchema.safeParse({
        currentPassword: 'current',
        newPassword: 'a'.repeat(8),
        revokeOtherSessions: true,
      }).success,
    ).toBe(true)
    expect(
      changePasswordRequestSchema.safeParse({
        currentPassword: 'current',
        newPassword: 'a'.repeat(128),
        revokeOtherSessions: true,
      }).success,
    ).toBe(true)
  })

  test('rejects passwords outside 8–128 characters and empty current passwords', () => {
    for (const newPassword of ['a'.repeat(7), 'a'.repeat(129)]) {
      expect(
        changePasswordRequestSchema.safeParse({
          currentPassword: 'current',
          newPassword,
          revokeOtherSessions: true,
        }).success,
      ).toBe(false)
    }
    expect(
      changePasswordRequestSchema.safeParse({
        currentPassword: '',
        newPassword: 'a'.repeat(8),
        revokeOtherSessions: true,
      }).success,
    ).toBe(false)
  })
})

describe('signInSocialRequestSchema', () => {
  test('accepts Google or GitHub and requires the client to handle the redirect', () => {
    expect(
      signInSocialRequestSchema.parse({
        provider: 'github',
        callbackURL: 'https://example.com/',
        errorCallbackURL: 'https://example.com/login',
        newUserCallbackURL: 'https://example.com/',
        disableRedirect: true,
      }).provider,
    ).toBe('github')
  })

  test('rejects an unknown provider', () => {
    expect(
      signInSocialRequestSchema.safeParse({ provider: 'apple', disableRedirect: true }).success,
    ).toBe(false)
  })
})

describe('socialProvidersResponseSchema', () => {
  test('accepts the configured ids and rejects an unknown provider', () => {
    expect(socialProvidersResponseSchema.parse({ providers: ['github'] })).toEqual({
      providers: ['github'],
    })
    expect(socialProvidersResponseSchema.safeParse({ providers: ['apple'] }).success).toBe(false)
  })
})

describe('signInSocialResponseSchema', () => {
  test('accepts the authorize URL payload', () => {
    expect(
      signInSocialResponseSchema.parse({
        url: 'https://github.com/login/oauth/authorize',
        redirect: false,
      }),
    ).toEqual({ url: 'https://github.com/login/oauth/authorize', redirect: false })
  })
})

describe('updateUserRequestSchema', () => {
  test('accepts trimmed name, https image URL, or null image to clear', () => {
    expect(updateUserRequestSchema.parse({ name: '  Minh Long  ' })).toEqual({
      name: 'Minh Long',
    })
    expect(updateUserRequestSchema.parse({ image: 'https://example.com/avatar.png' })).toEqual({
      image: 'https://example.com/avatar.png',
    })
    expect(updateUserRequestSchema.parse({ image: null })).toEqual({ image: null })
    expect(
      updateUserRequestSchema.parse({
        name: 'Minh Long',
        image: 'https://example.com/avatar.png',
      }),
    ).toEqual({ name: 'Minh Long', image: 'https://example.com/avatar.png' })
  })

  test('rejects empty object with neither name nor image', () => {
    expect(updateUserRequestSchema.safeParse({}).success).toBe(false)
  })

  test('rejects blank or oversized name', () => {
    expect(updateUserRequestSchema.safeParse({ name: '' }).success).toBe(false)
    expect(updateUserRequestSchema.safeParse({ name: '   ' }).success).toBe(false)
    expect(updateUserRequestSchema.safeParse({ name: 'a'.repeat(101) }).success).toBe(false)
  })

  test('rejects non-https or oversized image URLs', () => {
    for (const image of [
      'http://example.com/avatar.png',
      'javascript:alert(1)',
      'data:image/png;base64,iVBOR',
      'not-a-url',
      `https://example.com/${'a'.repeat(2040)}`,
    ]) {
      expect(updateUserRequestSchema.safeParse({ image }).success).toBe(false)
    }
  })
})

describe('updateUserResponseSchema', () => {
  test('accepts Better Auth runtime status payload and rejects invalid shapes', () => {
    expect(updateUserResponseSchema.parse({ status: true })).toEqual({ status: true })
    expect(updateUserResponseSchema.safeParse({}).success).toBe(false)
    expect(updateUserResponseSchema.safeParse({ status: 'ok' }).success).toBe(false)
  })
})
