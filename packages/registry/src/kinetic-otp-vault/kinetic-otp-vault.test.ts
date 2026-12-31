import { describe, expect, test } from 'bun:test'
import { isValidElement, type ReactNode } from 'react'
import { OtpVaultActions } from './otp-vault-actions'
import { DEFAULT_OTP_LABELS, resolveOtpStatusText } from './otp-vault-labels'
import { OtpVaultStatus, otpSlotClass, otpStatusClass } from './otp-vault-parts'
import { dispatchOtpVerification, runOtpVerification } from './otp-vault-verify'

interface ElementLike {
  type: unknown
  props: Record<string, unknown>
}

function collectElements(node: ReactNode, out: ElementLike[] = []): ElementLike[] {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, out)
    return out
  }
  if (!isValidElement<Record<string, unknown>>(node)) return out
  out.push({ type: node.type, props: node.props })
  collectElements(node.props.children as ReactNode, out)
  return out
}

describe('kinetic-otp-vault DX contract', () => {
  test('never compares against expectedCode when onVerify is provided', () => {
    expect(runOtpVerification('123456', '123456')).toBe(true)
    expect(runOtpVerification('999999', '123456')).toBe(false)
    expect(runOtpVerification('123456', '123456', () => false)).toBe(false)
    expect(runOtpVerification('999999', '123456', () => true)).toBe(true)
  })

  test('dispatches async verification with verifying, ok, err, and rejection handling', async () => {
    const events: string[] = []
    let resolveFn: ((value: boolean) => void) | undefined
    const pending = new Promise<boolean>((resolve) => {
      resolveFn = resolve
    })

    dispatchOtpVerification({
      code: '123456',
      expectedCode: '123456',
      onVerify: () => pending,
      isCurrent: () => true,
      onVerifying: () => events.push('verifying'),
      onOk: () => events.push('ok'),
      onErr: () => events.push('err'),
    })

    expect(events).toEqual(['verifying'])
    resolveFn?.(false)
    await Promise.resolve()
    await Promise.resolve()
    expect(events).toEqual(['verifying', 'err'])

    const rejected: string[] = []
    dispatchOtpVerification({
      code: '654321',
      expectedCode: '123456',
      onVerify: async () => {
        throw new Error('network down')
      },
      isCurrent: () => true,
      onVerifying: () => rejected.push('verifying'),
      onOk: () => rejected.push('ok'),
      onErr: () => rejected.push('err'),
    })
    await Promise.resolve()
    await Promise.resolve()
    expect(rejected).toEqual(['verifying', 'err'])

    const thrown: string[] = []
    dispatchOtpVerification({
      code: '123456',
      expectedCode: '123456',
      onVerify: () => {
        throw new Error('sync boom')
      },
      isCurrent: () => true,
      onVerifying: () => thrown.push('verifying'),
      onOk: () => thrown.push('ok'),
      onErr: () => thrown.push('err'),
    })
    expect(thrown).toEqual(['err'])
  })

  test('ignores stale async verification results', async () => {
    let current = true
    const events: string[] = []
    dispatchOtpVerification({
      code: '654321',
      expectedCode: '123456',
      onVerify: async () => true,
      isCurrent: () => current,
      onVerifying: () => events.push('verifying'),
      onOk: () => events.push('ok'),
      onErr: () => events.push('err'),
    })
    current = false
    await Promise.resolve()
    await Promise.resolve()
    expect(events).toEqual(['verifying'])
  })

  test('resolves clean production copy without leaking demo passcode hints', () => {
    expect(resolveOtpStatusText('idle', DEFAULT_OTP_LABELS, false)).toBe(
      'Enter the 6-digit code from your authenticator app.',
    )
    expect(resolveOtpStatusText('idle', DEFAULT_OTP_LABELS, true)).not.toContain('123456')
    expect(
      resolveOtpStatusText('idle', DEFAULT_OTP_LABELS, false, {
        statusIdle: 'Check your inbox for the code.',
      }),
    ).toBe('Check your inbox for the code.')
    expect(resolveOtpStatusText('verifying', DEFAULT_OTP_LABELS, false)).toBe('Verifying code…')
    expect(otpSlotClass('verifying', false)).toBe('kov-cell kov-cell--verifying')
    expect(otpStatusClass('verifying')).toBe('kov-status kov-status--verifying')
  })

  test('renders verifying spinner icon in OtpVaultStatus', () => {
    const els = collectElements(OtpVaultStatus({ phase: 'verifying', message: 'Verifying code…' }))
    const svg = els.find((el) => el.type === 'svg')
    expect(svg?.props.className).toBe('kov-status-icon kov-spinner')
  })

  test('hides demo buttons by default and supports opt-in demo, resend, reset, and busy locks', () => {
    const noop = () => {}
    expect(
      OtpVaultActions({
        labels: DEFAULT_OTP_LABELS,
        onTryOk: noop,
        onTryErr: noop,
        onReset: noop,
      }),
    ).toBeNull()

    const optInDemoEls = collectElements(
      OtpVaultActions({
        labels: DEFAULT_OTP_LABELS,
        showDemoActions: true,
        showReset: true,
        onTryOk: noop,
        onTryErr: noop,
        onReset: noop,
      }),
    )
    expect(optInDemoEls.some((el) => el.props['data-otp-ok'] === '')).toBe(true)
    expect(optInDemoEls.some((el) => el.props['data-otp-err'] === '')).toBe(true)
    expect(optInDemoEls.some((el) => el.props['data-otp-reset'] === '')).toBe(true)

    const prodEls = collectElements(
      OtpVaultActions({
        labels: DEFAULT_OTP_LABELS,
        showReset: true,
        onResend: noop,
        onTryOk: noop,
        onTryErr: noop,
        onReset: noop,
      }),
    )
    expect(prodEls.some((el) => el.props['data-otp-ok'] === '')).toBe(false)
    expect(prodEls.some((el) => el.props['data-otp-err'] === '')).toBe(false)
    expect(prodEls.some((el) => el.props['data-otp-resend'] === '')).toBe(true)

    const busyButtons = collectElements(
      OtpVaultActions({
        labels: DEFAULT_OTP_LABELS,
        showReset: true,
        busy: true,
        onResend: noop,
        onTryOk: noop,
        onTryErr: noop,
        onReset: noop,
      }),
    ).filter((el) => el.type === 'button')
    expect(busyButtons.length).toBe(2)
    expect(busyButtons.every((el) => el.props.disabled === true)).toBe(true)

    const disabledButtons = collectElements(
      OtpVaultActions({
        labels: DEFAULT_OTP_LABELS,
        showDemoActions: true,
        showReset: true,
        disabled: true,
        onResend: noop,
        onTryOk: noop,
        onTryErr: noop,
        onReset: noop,
      }),
    ).filter((el) => el.type === 'button')
    expect(disabledButtons.length).toBe(4)
    expect(disabledButtons.every((el) => el.props.disabled === true)).toBe(true)
  })
})
