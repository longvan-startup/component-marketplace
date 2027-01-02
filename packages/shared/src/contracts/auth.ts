/**
 * contracts/auth.ts — public API contract for Better Auth flows used by the
 * web app. Source of truth for BOTH sides (Văn ↔ Long).
 *
 * Unlike `catalog.ts`, these schemas describe `/api/auth/*` payloads, which
 * `apps/api/AGENTS.md` says the API must NOT wrap or translate — Better Auth
 * owns the wire shape. So this file is a type DESCRIPTION of an
 * already-fixed external contract (verified directly against
 * `better-auth@1.7.14`'s source in `api/routes/password.ts` and
 * `api/routes/email-verification.ts`), not a new envelope. Frontend code
 * maps the `error` callback param / `APIError` to UI states per
 * `apps/api/AUTH.md`'s "Frontend state mapping".
 *
 * Password bounds (8–128) mirror the explicit `minPasswordLength` and
 * `maxPasswordLength` settings in `apps/api/src/auth/config.ts`.
 */

import { z } from 'zod'

/* ------------------------------------------------------------------ */
/* Requests & responses — mirror Better Auth's own wire shape exactly. */
/* ------------------------------------------------------------------ */

export const requestPasswordResetRequestSchema = z.object({
  email: z.email(),
  redirectTo: z.string().optional(),
})

export const requestPasswordResetResponseSchema = z.object({
  status: z.boolean(),
  message: z.string().optional(),
})

export const resetPasswordRequestSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(128),
})

export const resetPasswordResponseSchema = z.object({
  status: z.boolean(),
})

export const changePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
  revokeOtherSessions: z.boolean().optional(),
})

export const revokeSessionsResponseSchema = z.object({
  status: z.boolean(),
})

/** The only error code Better Auth's `/reset-password/:token` GET callback
 * redirects with, for both an invalid and an expired token (same code). */
export const resetPasswordCallbackErrorSchema = z.enum(['INVALID_TOKEN'])

export type RequestPasswordResetRequest = z.infer<typeof requestPasswordResetRequestSchema>
export type RequestPasswordResetResponse = z.infer<typeof requestPasswordResetResponseSchema>
export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>
export type ResetPasswordResponse = z.infer<typeof resetPasswordResponseSchema>
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>
export type ChangePasswordResponse = z.infer<typeof changePasswordResponseSchema>
export type RevokeSessionsResponse = z.infer<typeof revokeSessionsResponseSchema>
export type ResetPasswordCallbackError = z.infer<typeof resetPasswordCallbackErrorSchema>

/* ------------------------------------------------------------------ */
/* Email verification (issue #92, slice 2) — mandatory before sign-in. */
/* ------------------------------------------------------------------ */

export const resendVerificationEmailRequestSchema = z.object({
  email: z.email(),
  callbackURL: z.string().optional(),
})

export const resendVerificationEmailResponseSchema = z.object({
  status: z.boolean(),
})

/** Error codes Better Auth's `/verify-email` GET callback can append to the
 * callback URL's query string (`?error=...`). Unlike password reset, a
 * verification link can distinguish "expired" from "otherwise invalid". */
export const verifyEmailCallbackErrorSchema = z.enum([
  'INVALID_TOKEN',
  'TOKEN_EXPIRED',
  'USER_NOT_FOUND',
])

export type ResendVerificationEmailRequest = z.infer<typeof resendVerificationEmailRequestSchema>
export type ResendVerificationEmailResponse = z.infer<typeof resendVerificationEmailResponseSchema>
export type VerifyEmailCallbackError = z.infer<typeof verifyEmailCallbackErrorSchema>

/* ------------------------------------------------------------------ */
/* Sign-in / sign-up / session (issue: web login + register pages).    */
/* Verified against `better-auth@1.7.14` `api/routes/sign-in.mjs`,     */
/* `sign-up.mjs`, `session.mjs`, `sign-out.mjs`. Dates arrive as ISO   */
/* strings over JSON. Unknown extra keys are stripped by `z.object`.   */
/* ------------------------------------------------------------------ */

export const userRoleSchema = z.enum(['user', 'seller', 'admin', 'super_admin'])
export type UserRole = z.infer<typeof userRoleSchema>

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  image: z.string().nullable().optional(),
  emailVerified: z.boolean(),
  role: userRoleSchema.optional(),
})

export const changePasswordResponseSchema = z.object({
  token: z.string().nullable(),
  user: authUserSchema,
})

export const signInEmailRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  callbackURL: z.string().optional(),
  rememberMe: z.boolean().optional(),
})

export const signInEmailResponseSchema = z.object({
  redirect: z.boolean(),
  token: z.string(),
  url: z.string().optional(),
  user: authUserSchema,
})

export const signUpEmailRequestSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8).max(128),
  callbackURL: z.string().optional(),
})

/** `token` is `null` whenever sign-up does not auto sign-in — always the
 * case here, since `requireEmailVerification: true` (apps/api auth config). */
export const signUpEmailResponseSchema = z.object({
  token: z.string().nullable(),
  user: authUserSchema,
})

/** `GET /api/auth/get-session` — JSON `null` when there is no session. */
export const getSessionResponseSchema = z
  .object({
    session: z.object({
      id: z.string(),
      userId: z.string(),
      expiresAt: z.string(),
    }),
    user: authUserSchema,
  })
  .nullable()

export const signOutResponseSchema = z.object({
  success: z.boolean(),
})

/** `POST /api/auth/sign-in/social` — Better Auth returns the provider
 * authorize URL when `disableRedirect` is true. Google and GitHub are the
 * only providers this app configures. A new social account is a Free user. */
export const socialProviderSchema = z.enum(['google', 'github'])

export const signInSocialRequestSchema = z.object({
  provider: socialProviderSchema,
  callbackURL: z.string().optional(),
  errorCallbackURL: z.string().optional(),
  newUserCallbackURL: z.string().optional(),
  disableRedirect: z.literal(true),
})

export const signInSocialResponseSchema = z.object({
  url: z.string().min(1),
  redirect: z.boolean(),
})

/** `GET /api/social-providers` — ids only. Secrets stay on the API. */
export const socialProvidersResponseSchema = z.object({
  providers: z.array(socialProviderSchema),
})

/** Better Auth error codes the sign-in / sign-up UI maps to messages.
 * Sign-up reports an existing email with either of the two
 * `USER_ALREADY_EXISTS*` codes depending on the code path. */
export const authFormErrorCodeSchema = z.enum([
  'INVALID_EMAIL_OR_PASSWORD',
  'EMAIL_NOT_VERIFIED',
  'USER_ALREADY_EXISTS',
  'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
  'INVALID_EMAIL',
  'PASSWORD_TOO_SHORT',
  'PASSWORD_TOO_LONG',
])

/** `POST /api/auth/update-user` — Better Auth requires at least one of
 * `name` or `image`. `image` accepts an `https://` URL or `null` to clear. */
export const updateUserRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    image: z
      .string()
      .trim()
      .max(2048)
      .url()
      .refine((u) => u.startsWith('https://'), 'Image URL must use https://')
      .nullable()
      .optional(),
  })
  .refine((v) => v.name !== undefined || v.image !== undefined, {
    message: 'At least one field must be provided',
  })

/** Better Auth `POST /api/auth/update-user` returns `{ status: true }` at runtime. */
export const updateUserResponseSchema = z.object({
  status: z.boolean(),
})

export type AuthUser = z.infer<typeof authUserSchema>
export type SignInEmailRequest = z.infer<typeof signInEmailRequestSchema>
export type SignInEmailResponse = z.infer<typeof signInEmailResponseSchema>
export type SignUpEmailRequest = z.infer<typeof signUpEmailRequestSchema>
export type SignUpEmailResponse = z.infer<typeof signUpEmailResponseSchema>
export type GetSessionResponse = z.infer<typeof getSessionResponseSchema>
export type SignOutResponse = z.infer<typeof signOutResponseSchema>
export type SocialProvider = z.infer<typeof socialProviderSchema>
export type SignInSocialRequest = z.infer<typeof signInSocialRequestSchema>
export type SignInSocialResponse = z.infer<typeof signInSocialResponseSchema>
export type SocialProvidersResponse = z.infer<typeof socialProvidersResponseSchema>
export type AuthFormErrorCode = z.infer<typeof authFormErrorCodeSchema>
export type UpdateUserRequest = z.infer<typeof updateUserRequestSchema>
export type UpdateUserResponse = z.infer<typeof updateUserResponseSchema>
