import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { createHost, type Host, killServices, pidsOf, servicesAlreadyRunning } from './test-host'

/* These scripts match processes by command line and stop them, so they only run
   on Linux, and never on a machine that already runs the app. */
const runnable = process.platform === 'linux' && !servicesAlreadyRunning()

describe.skipIf(!runnable)('VPS native scripts', () => {
  let host: Host

  beforeEach(() => {
    host = createHost()
  })

  afterEach(() => {
    killServices()
    host.remove()
  })

  test('supervise starts what is missing, once', () => {
    host.run('supervise.sh', '--once')
    const first = [pidsOf('api'), pidsOf('web'), pidsOf('tunnel')]
    host.run('supervise.sh', '--once')

    expect(first.map((list) => list.length)).toEqual([1, 1, 1])
    expect([pidsOf('api'), pidsOf('web'), pidsOf('tunnel')]).toEqual(first)
  }, 30_000)

  test('a running supervisor brings back a stopped service', async () => {
    host.startSupervisor()
    await host.until(() => pidsOf('web').length === 1)
    const before = pidsOf('web')[0]
    process.kill(Number(before), 'SIGKILL')

    await host.until(() => pidsOf('web').length === 1 && pidsOf('web')[0] !== before)
    expect(pidsOf('api')).toHaveLength(1)
  }, 30_000)

  test('check changes nothing', () => {
    const head = host.head()
    host.publish('new.txt', 'x')

    const out = host.run('deploy.sh', 'check')

    expect(out.text).toContain('So commit chua len may chu: 1')
    expect(host.head()).toBe(head)
    expect(pidsOf('api')).toHaveLength(0)
  }, 30_000)

  test('deploy updates, restarts api and web, and keeps the tunnel', () => {
    host.run('supervise.sh', '--once')
    const [api, tunnel] = [pidsOf('api')[0], pidsOf('tunnel')[0]]
    const target = host.publish('new.txt', 'x')

    const out = host.run('deploy.sh', 'deploy')

    expect(out.text).toContain('XONG')
    expect(out.code).toBe(0)
    expect(host.head()).toBe(target)
    expect(pidsOf('api')).toHaveLength(1)
    expect(pidsOf('api')[0]).not.toBe(api)
    expect(pidsOf('tunnel')).toEqual([tunnel as string])
    expect(pidsOf('supervisor').length).toBeGreaterThan(0)
    /* the lock is not inherited by the services, so a second run is possible */
    expect(host.run('deploy.sh', 'deploy').text).toContain('Khong can deploy')
  }, 60_000)

  test('an unhealthy release goes back to the previous commit', () => {
    const head = host.head()
    host.publish('UNHEALTHY', 'x')

    const out = host.run('deploy.sh', 'deploy')

    expect(out.code).not.toBe(0)
    expect(out.text).toContain('da quay ve ban cu')
    expect(host.head()).toBe(head)
    expect(pidsOf('api')).toHaveLength(1)
  }, 60_000)

  test('new migrations stop a plain deploy', () => {
    const head = host.head()
    host.publish('packages/db/drizzle/0001_next.sql', 'select 1;')

    const out = host.run('deploy.sh', 'deploy')

    expect(out.text).toContain('Co migration moi')
    expect(host.head()).toBe(head)
  }, 30_000)

  test('install saves web settings and hooks the boot file once', async () => {
    host.startByHand()
    await host.until(() => pidsOf('web').length === 1)

    const first = host.run('install.sh', '--boot-hook')
    const second = host.run('install.sh', '--boot-hook')

    expect(first.code).toBe(0)
    expect(readFileSync(host.webEnv, 'utf8')).toContain(
      'NEXT_PUBLIC_API_URL=https://x.test/api?a=1&b=2',
    )
    expect(readFileSync(host.webEnv, 'utf8')).not.toContain('SECRET')
    const boot = readFileSync(host.bootFile, 'utf8').split('\n')
    const hooks = boot.filter((line) => line.includes('# cmp-supervisor'))
    expect(hooks).toHaveLength(1)
    expect(boot.indexOf(hooks[0] as string)).toBeLessThan(
      boot.indexOf('exec /usr/local/bin/nodaroo-sshd'),
    )
    expect(second.text).toContain('Da cai tu khoi dong tu truoc')
    expect(existsSync(host.bootBackup)).toBe(true)
  }, 60_000)
})
