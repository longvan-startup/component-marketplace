/**
 * Client-side checks for the auth forms. The caller passes the messages of the
 * page's language. The forms turn
 * off the browser's own validation bubble ("Please fill out this field.") and show
 * these under each field instead. They only catch the obvious mistakes before a
 * request is sent; the API still validates everything.
 */

import type { authForms } from '../../i18n/account/auth-forms'

export type ValidationMessages = (typeof authForms)['vi']['validation']

export const MIN_PASSWORD_LENGTH = 8

/* Loose on purpose: something before and after one "@", and a dot in the domain. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** One message per field name; a field with no problem has no entry. */
export type FieldErrors<K extends string> = Partial<Record<K, string>>

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean)
}

export function validateName(value: string, m: ValidationMessages): string | undefined {
  return value.trim() ? undefined : m.name
}

export function validateEmail(value: string, m: ValidationMessages): string | undefined {
  const email = value.trim()
  if (!email) return m.emailMissing
  return EMAIL_PATTERN.test(email) ? undefined : m.emailInvalid
}

/** A password being chosen: it must also be long enough. */
export function validateNewPassword(value: string, m: ValidationMessages): string | undefined {
  if (!value) return m.passwordMissing
  return value.length < MIN_PASSWORD_LENGTH ? m.passwordShort(MIN_PASSWORD_LENGTH) : undefined
}

/** A password being typed to sign in: only that it is not empty. */
export function validateCurrentPassword(value: string, m: ValidationMessages): string | undefined {
  return value ? undefined : m.passwordMissing
}
