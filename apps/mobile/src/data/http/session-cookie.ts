/**
 * The session of a Google or GitHub sign-in. It ends in the system browser, whose
 * cookies the app cannot see, so the API hands the session cookie over in the
 * return link. It is kept here and sent with each request in place of the
 * platform cookie jar, which still serves the email sign-in. Never log it.
 */
export interface CookieStorage {
  read: () => Promise<string | null>
  write: (cookie: string | null) => Promise<void>
}

const SESSION = /(?:^|,\s*)((?:__Secure-|__Host-)?better-auth\.session_token)=([^;,]*)([^,]*)/g

let held: string | null = null
let storage: CookieStorage | null = null

/** `name=value` to send back, null when the header ends the session, undefined without one. */
export function readSessionCookie(setCookie: string | null): string | null | undefined {
  const last = [...(setCookie ?? '').matchAll(SESSION)].at(-1)
  if (!last) return undefined
  const [, name, value, attributes = ''] = last
  return value && !/;\s*max-age=0\b/i.test(attributes) ? `${name}=${value}` : null
}

export function holdSession(cookie: string | null): void {
  if (cookie === held) return
  held = cookie
  void storage?.write(cookie).catch(() => undefined)
}

/** Reads the session of the last run; call it before the first request. */
export async function restoreSession(from: CookieStorage): Promise<void> {
  storage = from
  held = await from.read().catch(() => null)
}

/** Takes the session out of the link the browser came back with. */
export function holdReturnedSession(link: string): boolean {
  const cookie = readSessionCookie(new URL(link).searchParams.get('cookie'))
  if (!cookie) return false
  holdSession(cookie)
  return true
}

/** Why the API sent the browser back without a session, as a short code. */
export function returnedError(link: string): string {
  const code = new URL(link).searchParams.get('error') ?? ''
  return /^\w{1,60}$/.test(code) ? code : 'no_session'
}

/** What a request to the API needs to be recognised. */
export function sessionInit(): { credentials: RequestCredentials; headers: { cookie?: string } } {
  return held
    ? { credentials: 'omit', headers: { cookie: held } }
    : { credentials: 'include', headers: {} }
}

/** The API may replace or end the session in any reply, as after a new password. */
export function followReply(response: Response): void {
  if (!held) return
  const cookie = readSessionCookie(response.headers.get('set-cookie'))
  if (cookie !== undefined) holdSession(cookie)
}
