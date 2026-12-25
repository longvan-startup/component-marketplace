import type { LoginCommand, LogoutCommand } from './args.js'
import { deleteStoredToken, saveStoredToken } from './auth-store.js'

const DEVICE_GRANT_TYPE = 'urn:ietf:params:oauth:grant-type:device_code'
const MAX_POLL_INTERVAL_SECONDS = 60

interface DeviceCodePayload {
  device_code: string
  user_code: string
  verification_uri: string
  verification_uri_complete?: string
  expires_in: number
  interval: number
}

interface DeviceTokenErrorPayload {
  error?: string
  message?: string
  interval?: number
}

interface DeviceTokenSuccessPayload {
  access_token: string
  token_type?: string
  expires_in: number
}

export interface LoginDeps {
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  now?: () => number
  credentialsPath?: string
  stdout?: (line: string) => void
  stderr?: (line: string) => void
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Executes OAuth 2.0 Device Authorization Flow against `/device/code` and `/device/token`. */
export async function runLoginCommand(cmd: LoginCommand, deps: LoginDeps = {}): Promise<number> {
  const fetchImpl = deps.fetchImpl ?? fetch
  const sleep = deps.sleep ?? defaultSleep
  const now = deps.now ?? Date.now
  const stdout = deps.stdout ?? ((line: string) => console.log(line))
  const stderr = deps.stderr ?? ((line: string) => console.error(line))

  let codeRes: Response
  try {
    codeRes = await fetchImpl(`${cmd.registryUrl}/device/code`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ client_name: 'luva-cli' }),
    })
  } catch (error) {
    stderr(
      `Could not reach ${cmd.registryUrl}/device/code: ${error instanceof Error ? error.message : String(error)}`,
    )
    return 1
  }

  if (!codeRes.ok) {
    stderr(`Failed to start device login (HTTP ${codeRes.status}).`)
    return 1
  }

  const device = (await codeRes.json()) as DeviceCodePayload
  const verifyUrl = device.verification_uri_complete ?? device.verification_uri
  stdout(
    `Open the link below in your browser to approve CLI access:\n` +
      `  ${verifyUrl}\n` +
      `Verification code: ${device.user_code}\n` +
      `Waiting for approval...`,
  )

  let intervalSeconds = Math.max(1, device.interval || 5)
  const deadlineMs = now() + Math.max(1, device.expires_in) * 1000

  while (now() < deadlineMs) {
    await sleep(intervalSeconds * 1000)

    const body = new URLSearchParams({
      device_code: device.device_code,
      grant_type: DEVICE_GRANT_TYPE,
    })

    let tokenRes: Response
    try {
      tokenRes = await fetchImpl(`${cmd.registryUrl}/device/token`, {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
          accept: 'application/json',
        },
        body: body.toString(),
      })
    } catch (error) {
      stderr(
        `Network error while polling for authorization: ${error instanceof Error ? error.message : String(error)}`,
      )
      return 1
    }

    if (tokenRes.ok) {
      const success = (await tokenRes.json()) as DeviceTokenSuccessPayload
      const savedPath = saveStoredToken(cmd.registryUrl, success.access_token, success.expires_in, {
        credentialsPath: deps.credentialsPath,
        now,
      })
      stdout(`Logged in successfully. Credentials saved securely to ${savedPath}.`)
      return 0
    }

    const err = (await tokenRes.json().catch(() => ({}))) as DeviceTokenErrorPayload
    if (err.error === 'authorization_pending') {
      continue
    }
    if (err.error === 'slow_down') {
      intervalSeconds = Math.min(
        MAX_POLL_INTERVAL_SECONDS,
        err.interval && err.interval > intervalSeconds ? err.interval : intervalSeconds + 5,
      )
      continue
    }
    if (err.error === 'access_denied') {
      stderr('Authorization was denied in the browser.')
      return 1
    }
    if (err.error === 'expired_token') {
      stderr('Device code expired. Run "luva-ui login" again.')
      return 1
    }

    stderr(`Login failed (HTTP ${tokenRes.status}): ${err.message ?? err.error ?? 'unknown error'}`)
    return 1
  }

  stderr('Device code expired before authorization completed. Run "luva-ui login" again.')
  return 1
}

export function runLogoutCommand(cmd: LogoutCommand, deps: LoginDeps = {}): number {
  const stdout = deps.stdout ?? ((line: string) => console.log(line))
  const removed = deleteStoredToken(cmd.registryUrl, { credentialsPath: deps.credentialsPath })
  stdout(
    removed
      ? `Removed saved credentials for ${cmd.registryUrl}.`
      : `No saved credentials found for ${cmd.registryUrl}.`,
  )
  return 0
}
