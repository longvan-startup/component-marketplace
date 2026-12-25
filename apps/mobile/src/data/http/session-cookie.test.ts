import { afterEach, describe, expect, test } from 'bun:test'

import {
  followReply,
  holdReturnedSession,
  holdSession,
  readSessionCookie,
  restoreSession,
  returnedError,
  sessionInit,
} from './session-cookie'

const NAME = '__Secure-better-auth.session_token'
const SET = `better-auth.state=; Max-Age=0; Path=/, ${NAME}=abc.d%2Bf%3D; Max-Age=604800; Path=/; HttpOnly; Secure`

afterEach(() => holdSession(null))

describe('session cookie', () => {
  test('is read among other cookies, with its value untouched', () => {
    expect(readSessionCookie(SET)).toBe(`${NAME}=abc.d%2Bf%3D`)
    expect(readSessionCookie('better-auth.session_token=x; Path=/')).toBe(
      'better-auth.session_token=x',
    )
    expect(readSessionCookie('better-auth.state=x; Path=/')).toBeUndefined()
    expect(readSessionCookie(null)).toBeUndefined()
    expect(readSessionCookie(`${NAME}=; Max-Age=0; Path=/`)).toBeNull()
  })

  test('from the return link replaces the cookie jar', () => {
    expect(sessionInit()).toEqual({ credentials: 'include', headers: {} })
    expect(holdReturnedSession(`luva://signed-in?cookie=${encodeURIComponent(SET)}`)).toBe(true)
    expect(sessionInit()).toEqual({
      credentials: 'omit',
      headers: { cookie: `${NAME}=abc.d%2Bf%3D` },
    })
  })

  test('a return link with an error signs nobody in', () => {
    expect(holdReturnedSession('luva://signed-in?error=access_denied')).toBe(false)
    expect(sessionInit().credentials).toBe('include')
  })

  test('the reason of a refused sign-in is a plain code', () => {
    expect(returnedError('luva://signed-in?error=account_not_linked')).toBe('account_not_linked')
    expect(returnedError('luva://signed-in')).toBe('no_session')
    expect(returnedError('luva://signed-in?error=call%20this%20number')).toBe('no_session')
  })

  test('follows a replaced and an ended session, and saves both', async () => {
    const saved: (string | null)[] = []
    await restoreSession({
      read: async () => `${NAME}=old`,
      write: async (cookie) => void saved.push(cookie),
    })
    expect(sessionInit().headers.cookie).toBe(`${NAME}=old`)
    const reply = (cookie: string) => new Response('', { headers: { 'set-cookie': cookie } })
    followReply(new Response(''))
    followReply(reply(`${NAME}=new; Path=/`))
    expect(sessionInit().headers.cookie).toBe(`${NAME}=new`)
    followReply(reply(`${NAME}=; Max-Age=0`))
    expect(sessionInit().credentials).toBe('include')
    expect(saved).toEqual([`${NAME}=new`, null])
  })
})
