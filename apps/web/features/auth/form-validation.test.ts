import { describe, expect, test } from 'bun:test'
import { messagesFor } from '../../i18n/messages'
import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateCurrentPassword,
  validateEmail,
  validateName,
  validateNewPassword,
} from './form-validation'

const m = messagesFor('vi').authForms.validation
const en = messagesFor('en').authForms.validation

describe('form validation messages', () => {
  test('a name must not be blank', () => {
    expect(validateName('', m)).toBe('Vui lòng nhập họ và tên.')
    expect(validateName('   ', m)).toBe('Vui lòng nhập họ và tên.')
    expect(validateName('Nguyễn Văn A', m)).toBeUndefined()
  })

  test('an email must be present and shaped like one', () => {
    expect(validateEmail('', m)).toBe('Vui lòng nhập email.')
    expect(validateEmail('  ', m)).toBe('Vui lòng nhập email.')
    expect(validateEmail('ban@', m)).toBe('Email không hợp lệ.')
    expect(validateEmail('ban@email', m)).toBe('Email không hợp lệ.')
    expect(validateEmail('ban email@x.com', m)).toBe('Email không hợp lệ.')
    expect(validateEmail(' ban@email.com ', m)).toBeUndefined()
  })

  test('a new password needs the minimum length', () => {
    expect(validateNewPassword('', m)).toBe('Vui lòng nhập mật khẩu.')
    expect(validateNewPassword('1234567', m)).toBe(
      `Mật khẩu cần tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.`,
    )
    expect(validateNewPassword('12345678', m)).toBeUndefined()
  })

  test('a password for signing in only has to be filled', () => {
    expect(validateCurrentPassword('', m)).toBe('Vui lòng nhập mật khẩu.')
    expect(validateCurrentPassword('x', m)).toBeUndefined()
  })

  test('the messages follow the language passed in', () => {
    expect(validateEmail('', en)).toBe('Enter your email.')
    expect(validateNewPassword('1', en)).toBe('The password needs at least 8 characters.')
  })

  test('hasErrors ignores fields without a message', () => {
    expect(hasErrors({})).toBe(false)
    expect(hasErrors({ email: undefined })).toBe(false)
    expect(hasErrors({ email: undefined, name: 'x' })).toBe(true)
  })
})
