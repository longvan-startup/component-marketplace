import { describe, expect, test } from 'bun:test'
import { createMockControlRoomSource } from './control-room-mock'
import { ControlRoomError, createHttpControlRoomSource } from './control-room-source'
import { describeChange, isMoving, runProgress, timeAgo } from './release-state'

const SHA = 'c'.repeat(40)
const answering = (status: number, body: object) =>
  createHttpControlRoomSource({
    publicApiUrl: 'https://api.test/',
    fetchImpl: (async () => Response.json(body, { status })) as unknown as typeof fetch,
  })
const problem = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error) => (error instanceof ControlRoomError ? error.problem : String(error)),
  )

describe('control room source', () => {
  test('tells a missing GitHub App, a GitHub failure and an outage apart', async () => {
    expect(await problem(answering(503, {}).read())).toBe('not-configured')
    expect(await problem(answering(502, {}).read())).toBe('github')
    expect(await problem(answering(500, {}).read())).toBe('unavailable')
    expect(await problem(answering(200, { targets: 'x' }).read())).toBe('unavailable')
  })

  test('keeps the reason a release was refused', async () => {
    const source = answering(409, { code: 'RELEASE_CANDIDATE_CHANGED', message: 'x' })
    expect(await problem(source.start({ target: 'vercel-admin', sha: SHA }))).toBe('changed')
  })

  test('tells a missing connection apart from an account or an app without access', async () => {
    const refused = (status: number, code: string) =>
      problem(answering(status, { code, message: 'x' }).read())
    expect(await refused(403, 'GITHUB_CONNECTION_REQUIRED')).toBe('connect')
    expect(await refused(403, 'REPOSITORY_ACCESS_REQUIRED')).toBe('no-access')
    expect(await refused(502, 'GITHUB_APP_NOT_ALLOWED')).toBe('app-access')
  })

  test('connecting goes through the API, which keeps the token away from the page', () => {
    const source = answering(200, {})
    const connect = 'https://api.test/admin/control-room/github/connect'
    expect(source.connectHref()).toBe(connect)
    expect(source.connectHref(true)).toBe(`${connect}?switch=1`)
  })

  test('tells why an approval was refused', async () => {
    const refused = (status: number, code: string) =>
      problem(answering(status, { code, message: 'x' }).approve(5))
    expect(await refused(403, 'APPROVER_REQUIRED')).toBe('not-approver')
    expect(await refused(409, 'APPROVAL_NOT_SET_UP')).toBe('approval-setup')
    expect(await refused(409, 'APPROVAL_NOT_WAITING')).toBe('not-waiting')
  })

  test('says when a run can no longer run again', async () => {
    const source = answering(409, { code: 'ACTION_NOT_RERUNNABLE', message: 'x' })
    expect(await problem(source.rerun(5))).toBe('not-rerunnable')
  })

  test('preview goes through the API, which holds the secret', () => {
    expect(answering(200, {}).previewHref('vercel-admin')).toBe(
      'https://api.test/admin/control-room/preview/vercel-admin',
    )
  })
})

describe('release state', () => {
  test('sample data starts moving once a release is asked for', async () => {
    const source = createMockControlRoomSource()
    expect(isMoving(await source.read())).toBe(false)
    await source.start({ target: 'vercel-services', sha: SHA })
    const after = await source.read()
    expect(after.targets[0]?.action).toBe('in-progress')
    expect(isMoving(after)).toBe(true)
    expect(after.targets[0]?.run?.state).toBe('waiting')
    await source.approve(after.targets[0]?.run?.id ?? 0)
    expect((await source.read()).targets[0]?.run?.state).toBe('running')
  })

  test('progress names the failed step', () => {
    const step = (name: string, state: 'success' | 'failure' | 'none') => ({ name, state })
    const run = {
      id: 1,
      sha: SHA,
      state: 'failure' as const,
      url: 'https://github.com',
      startedAt: '2026-12-31T00:00:00.000Z',
      steps: [step('a', 'success'), step('b', 'failure'), step('c', 'none')],
    }
    expect(runProgress(run)).toEqual({ done: 1, total: 3, current: 'b' })
  })

  test('a commit title reads as a plain change', () => {
    expect(describeChange('fix(web): keep the link (#12)')).toEqual({
      kind: 'fix',
      text: 'Keep the link',
    })
    expect(describeChange('docs: x').kind).toBe('other')
    expect(describeChange('Plain title')).toEqual({ kind: 'other', text: 'Plain title' })
  })

  test('time reads in the language shown', () => {
    const now = Date.parse('2026-12-31T12:00:00Z')
    expect(timeAgo('2026-12-31T09:00:00Z', 'en', 'just now', now)).toBe('3 hours ago')
    expect(timeAgo('2026-12-31T09:00:00Z', 'vi', 'vừa xong', now)).toBe('3 giờ trước')
    expect(timeAgo('2026-12-30T11:00:00Z', 'vi', 'vừa xong', now)).toBe('hôm qua')
    expect(timeAgo('2026-12-31T11:59:30Z', 'vi', 'vừa xong', now)).toBe('vừa xong')
  })
})
