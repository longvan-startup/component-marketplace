/**
 * A throwaway stand-in for the VPS used by native.test.ts: a git checkout with
 * an origin, and stub `bun`, `curl` and `cloudflared` that look like the real
 * processes to the scripts.
 */
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const SCRIPTS = ['common.sh', 'supervise.sh', 'deploy.sh', 'install.sh']
const PATTERNS = {
  api: 'apps/api/dist/index.js',
  web: 'run --cwd apps/web start',
  tunnel: 'cloudflared.* tunnel --url',
  supervisor: 'native/supervise.sh',
}

const STUB_BUN = `#!/usr/bin/env bash
case "$*" in
  install*|"run build") exit 0 ;;
  -e*) name="\${2#*env[\\'}"; sed -n "s/^\${name%%\\'*}=//p" .env | tr -d '\\n'; exit 0 ;;
esac
while :; do sleep 1; done
`
/* healthy unless the checked-out commit carries an UNHEALTHY file */
const STUB_CURL = `#!/usr/bin/env bash
[ -f "$STUB_APP/UNHEALTHY" ] && exit 22
printf '200'
`
const STUB_TUNNEL = '#!/usr/bin/env bash\nwhile :; do sleep 1; done\n'

export function pidsOf(service: keyof typeof PATTERNS): string[] {
  const found = Bun.spawnSync(['pgrep', '-f', '--', PATTERNS[service]]).stdout.toString()
  return found.split('\n').filter(Boolean)
}

export function servicesAlreadyRunning(): boolean {
  return Object.keys(PATTERNS).some((name) => pidsOf(name as keyof typeof PATTERNS).length > 0)
}

export function killServices(): void {
  for (const name of ['supervisor', 'api', 'web', 'tunnel'] as const) {
    for (const pid of pidsOf(name)) Bun.spawnSync(['kill', '-9', pid])
  }
}

export function createHost() {
  const root = mkdtempSync(join(tmpdir(), 'cmp-native-'))
  const app = join(root, 'app')
  const ops = join(root, 'ops')
  const bin = join(root, 'bin')
  const bootFile = join(root, 'run.sh')
  const write = (path: string, text: string) => {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  const git = (cwd: string, ...args: string[]) => {
    const done = Bun.spawnSync(['git', '-c', 'user.name=t', '-c', 'user.email=t@t.test', ...args], {
      cwd,
    })
    if (done.exitCode !== 0) throw new Error(done.stderr.toString())
    return done.stdout.toString().trim()
  }

  for (const [name, text] of [
    ['bun', STUB_BUN],
    ['curl', STUB_CURL],
    ['cloudflared', STUB_TUNNEL],
  ] as const) {
    write(join(bin, name), text)
    chmodSync(join(bin, name), 0o755)
  }
  const origin = join(root, 'origin.git')
  const author = join(root, 'author')
  mkdirSync(origin)
  git(origin, 'init', '-q', '--bare', '-b', 'main')
  git(root, 'clone', '-q', origin, author)
  git(author, 'checkout', '-q', '-b', 'main')
  for (const script of SCRIPTS) {
    mkdirSync(join(author, 'deploy/vps/native'), { recursive: true })
    copyFileSync(join(import.meta.dir, script), join(author, 'deploy/vps/native', script))
  }
  write(join(author, '.gitignore'), '.env\n')
  write(join(author, 'apps/web/package.json'), '{}')
  write(join(author, 'packages/db/drizzle/0000_start.sql'), 'select 1;')
  git(author, 'add', '-A')
  git(author, 'commit', '-qm', 'start')
  git(author, 'push', '-q', 'origin', 'main')
  git(root, 'clone', '-q', origin, app)
  write(join(app, '.env'), 'PORT=4000\nBETTER_AUTH_SECRET=test-only\n')
  write(join(ops, 'web.env'), 'PORT=3000\n')
  write(bootFile, "#!/bin/sh\necho 'Starting'\nexec /usr/local/bin/nodaroo-sshd\n")

  const env = {
    PATH: `${bin}:/usr/local/bin:/usr/bin:/bin`,
    HOME: root,
    APP: app,
    OPS: ops,
    BUN: join(bin, 'bun'),
    CLOUDFLARED: join(bin, 'cloudflared'),
    BOOT_FILE: bootFile,
    STUB_APP: app,
    WAIT: '6',
    INTERVAL: '1',
  }
  const script = (name: string) => join(app, 'deploy/vps/native', name)

  return {
    bootFile,
    bootBackup: join(ops, 'boot-file.backup'),
    webEnv: join(ops, 'web.env'),
    head: () => git(app, 'rev-parse', 'HEAD'),
    /* commits one file on origin/main and returns the new commit */
    publish(path: string, text: string) {
      write(join(author, path), text)
      git(author, 'add', '-A')
      git(author, 'commit', '-qm', path)
      git(author, 'push', '-q', 'origin', 'main')
      return git(author, 'rev-parse', 'HEAD')
    },
    run(name: string, arg: string) {
      /* output goes to a file: the services outlive the script and would hold a pipe open */
      const log = join(root, 'out.txt')
      const done = Bun.spawnSync(
        ['bash', '-c', 'bash "$0" "$1" >"$2" 2>&1', script(name), arg, log],
        {
          env,
        },
      )
      return { code: done.exitCode, text: Bun.spawnSync(['cat', log]).stdout.toString() }
    },
    startSupervisor() {
      Bun.spawn(['setsid', 'bash', script('supervise.sh')], {
        env,
        stdio: ['ignore', 'ignore', 'ignore'],
      }).unref()
    },
    /* web and api as someone typed them, with the settings only in their environment */
    startByHand() {
      rmSync(join(ops, 'web.env'))
      const start = (args: string[], extra: Record<string, string>) =>
        Bun.spawn(['setsid', env.BUN, ...args], {
          env: { ...env, ...extra },
          cwd: app,
          stdio: ['ignore', 'ignore', 'ignore'],
        }).unref()
      start(['apps/api/dist/index.js'], { PORT: '4000', BETTER_AUTH_SECRET: 'test-only' })
      start(['run', '--cwd', 'apps/web', 'start'], {
        PORT: '3000',
        NEXT_PUBLIC_API_URL: 'https://x.test/api?a=1&b=2',
        DATABASE_SECRET: 'not-for-the-web',
      })
    },
    async until(ready: () => boolean) {
      for (let i = 0; i < 100; i++) {
        if (ready()) return
        await Bun.sleep(200)
      }
      throw new Error('timed out waiting')
    },
    remove: () => rmSync(root, { recursive: true, force: true }),
  }
}

export type Host = ReturnType<typeof createHost>
