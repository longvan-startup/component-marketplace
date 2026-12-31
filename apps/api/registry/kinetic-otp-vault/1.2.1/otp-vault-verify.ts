/** Sync and async verification dispatch helpers for KineticOtpVault. */
export function runOtpVerification(
  code: string,
  expectedCode: string,
  onVerify?: (code: string) => boolean | Promise<boolean>,
): boolean | Promise<boolean> {
  if (onVerify) return onVerify(code)
  return code === expectedCode
}

export function isThenable(value: boolean | Promise<boolean>): value is Promise<boolean> {
  return typeof value === 'object' && value !== null && typeof value.then === 'function'
}

export function dispatchOtpVerification({
  code,
  expectedCode,
  onVerify,
  isCurrent,
  onVerifying,
  onOk,
  onErr,
}: {
  code: string
  expectedCode: string
  onVerify?: (code: string) => boolean | Promise<boolean>
  isCurrent: () => boolean
  onVerifying: () => void
  onOk: () => void
  onErr: () => void
}): void {
  let outcome: boolean | Promise<boolean>
  try {
    outcome = runOtpVerification(code, expectedCode, onVerify)
  } catch {
    if (isCurrent()) onErr()
    return
  }
  if (!isCurrent()) return
  if (isThenable(outcome)) {
    onVerifying()
    Promise.resolve(outcome)
      .then((ok) => {
        if (!isCurrent()) return
        if (ok) onOk()
        else onErr()
      })
      .catch(() => {
        if (!isCurrent()) return
        onErr()
      })
    return
  }
  if (outcome) onOk()
  else onErr()
}
