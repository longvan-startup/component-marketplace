import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DEFAULT_REGISTRY_URL, parseCliArgs } from './args.js'
import { readEnvFileToken } from './env-file.js'
import { runInitCommand } from './init.js'
import { runAddCommand } from './runner.js'

const SECRET = 'luva_pat_secret_value'
let cwd: string

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'luva-ui-init-'))
})
afterEach(() => {
  rmSync(cwd, { recursive: true, force: true })
})

const file = (name: string) => join(cwd, name)
const components = () => readFileSync(file('components.json'), 'utf8')

function init(env: Record<string, string> = {}) {
  const out: string[] = []
  const err: string[] = []
  const code = runInitCommand(
    { kind: 'init', registryUrl: DEFAULT_REGISTRY_URL },
    {
      cwd,
      env,
      credentialsPath: file('credentials.json'),
      stdout: (line) => out.push(line),
      stderr: (line) => err.push(line),
    },
  )
  return { code, out: out.join('\n'), err: err.join('\n') }
}

describe('luva-ui init', () => {
  test('is parsed like login', () => {
    expect(parseCliArgs(['init'])).toEqual({ kind: 'init', registryUrl: DEFAULT_REGISTRY_URL })
  })

  test('stops without components.json and creates nothing', () => {
    expect(() => init()).toThrow('npx shadcn@latest init')
    expect(existsSync(file('components.json'))).toBe(false)
  })

  test('keeps other keys and registries, and a second run writes nothing', () => {
    writeFileSync(
      file('components.json'),
      JSON.stringify({ style: 'x', registries: { '@other': 'https://o.test/{name}.json' } }),
    )
    const first = init()
    expect(first.code).toBe(0)
    expect(first.out).toContain('https://luva-ui.vercel.app/account/security')
    const written = components()
    expect(JSON.parse(written).style).toBe('x')
    expect(Object.keys(JSON.parse(written).registries)).toEqual(['@other', '@luva'])

    expect(init().out).toContain('already set up')
    expect(components()).toBe(written)
  })

  test('never writes or prints a token', () => {
    writeFileSync(file('components.json'), '{}')
    writeFileSync(file('.env.local'), `LUVA_TOKEN=${SECRET}\n`)
    for (const run of [init(), init({ LUVA_TOKEN: SECRET })]) {
      expect(run.out).toContain('a token is already set')
      expect(run.out + run.err).not.toContain(SECRET)
    }
    expect(components()).not.toContain(SECRET)
    expect(components()).toContain(`Bearer \${LUVA_TOKEN}`)
  })

  test('warns only when git would commit .env.local', () => {
    writeFileSync(file('components.json'), '{}')
    expect(init().err).toBe('')
    spawnSync('git', ['init', '-q'], { cwd })
    expect(init().err).toContain('.gitignore')
    writeFileSync(file('.gitignore'), '.env*\n')
    expect(init().err).toBe('')
  })
})

describe('token from the env files', () => {
  test('reads quotes, export and comments, preferring .env.local', () => {
    expect(readEnvFileToken(cwd)).toBeUndefined()
    writeFileSync(file('.env'), 'export LUVA_TOKEN="from-env" # ci\n')
    expect(readEnvFileToken(cwd)).toBe('from-env')
    writeFileSync(file('.env.local'), 'A=1\r\nLUVA_TOKEN=from-local # mine\r\n')
    expect(readEnvFileToken(cwd)).toBe('from-local')
    writeFileSync(file('.env.local'), 'LUVA_TOKEN=\nOTHER_LUVA_TOKEN=no\n')
    expect(readEnvFileToken(cwd)).toBe('from-env')
  })

  test('add @luva/<slug> uses it, and a shell variable wins', () => {
    writeFileSync(file('components.json'), '{}')
    writeFileSync(file('.env.local'), `LUVA_TOKEN=${SECRET}\n`)
    const used: Array<string | undefined> = []
    for (const env of [{}, { LUVA_TOKEN: 'from-shell' }]) {
      const code = runAddCommand(
        {
          kind: 'add',
          slug: 'glass-bubble',
          pro: true,
          yes: false,
          registryUrl: DEFAULT_REGISTRY_URL,
        },
        {
          cwd,
          env,
          credentialsPath: file('credentials.json'),
          stdout: () => {},
          spawn: (_command, _args, _cwd, childEnv) => {
            used.push(childEnv.LUVA_TOKEN)
            return { status: 0 }
          },
        },
      )
      expect(code).toBe(0)
    }
    expect(used).toEqual([SECRET, 'from-shell'])
  })
})
