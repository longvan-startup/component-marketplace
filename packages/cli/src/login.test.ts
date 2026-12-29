import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseCliArgs } from './args.js'
import { deleteStoredToken, loadStoredToken, saveStoredToken } from './auth-store.js'
import { runLoginCommand, runLogoutCommand } from './login.js'
import { runAddCommand } from './runner.js'

const TOKEN_PLACEHOLDER = `\${LUVA_TOKEN}`

describe('auth-store', () => {
  test('saves, loads, expires, and deletes tokens per registry', () => {
    const dir = mkdtempSync(join(tmpdir(), 'luva-cli-auth-'))
    const credentialsPath = join(dir, 'credentials.json')
    try {
      const t0 = 1_700_000_000_000
      saveStoredToken('https://api.example.test/', 'tok_prod', 60, {
        credentialsPath,
        now: () => t0,
      })
      saveStoredToken('http://localhost:4000', 'tok_local', 60, {
        credentialsPath,
        now: () => t0,
      })

      expect(
        loadStoredToken('https://api.example.test', { credentialsPath, now: () => t0 + 1000 }),
      ).toBe('tok_prod')
      expect(
        loadStoredToken('https://api.example.test', { credentialsPath, now: () => t0 + 61_000 }),
      ).toBeNull()
      expect(
        loadStoredToken('http://localhost:4000', { credentialsPath, now: () => t0 + 1000 }),
      ).toBe('tok_local')

      expect(deleteStoredToken('https://api.example.test', { credentialsPath })).toBe(true)
      expect(deleteStoredToken('https://api.example.test', { credentialsPath })).toBe(false)
      expect(
        loadStoredToken('https://api.example.test', { credentialsPath, now: () => t0 }),
      ).toBeNull()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('login & logout commands', () => {
  test('parses login and logout commands', () => {
    expect(parseCliArgs(['login', '--registry-url=http://localhost:4000/'])).toEqual({
      kind: 'login',
      registryUrl: 'http://localhost:4000',
    })
    expect(parseCliArgs(['logout', '--registry-url', 'https://api.example.test'])).toEqual({
      kind: 'logout',
      registryUrl: 'https://api.example.test',
    })
  })

  test('completes device flow across authorization_pending and slow_down without printing token', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'luva-cli-login-'))
    const credentialsPath = join(dir, 'credentials.json')
    const secret = 'luva_pat_device_flow_secret_xyz'
    const sleeps: number[] = []
    const logs: string[] = []
    const errors: string[] = []
    let pollCount = 0

    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input)
      if (url.endsWith('/device/code')) {
        return new Response(
          JSON.stringify({
            device_code: 'dev_123',
            user_code: 'ABCD-EFGH',
            verification_uri: 'https://app.example.test/device',
            verification_uri_complete: 'https://app.example.test/device?user_code=ABCD-EFGH',
            expires_in: 600,
            interval: 5,
          }),
          { status: 200 },
        )
      }
      pollCount += 1
      if (pollCount === 1) {
        return new Response(JSON.stringify({ error: 'authorization_pending' }), { status: 400 })
      }
      if (pollCount === 2) {
        return new Response(JSON.stringify({ error: 'slow_down', interval: 10 }), { status: 400 })
      }
      return new Response(
        JSON.stringify({ access_token: secret, token_type: 'Bearer', expires_in: 3600 }),
        { status: 200 },
      )
    }

    try {
      const code = await runLoginCommand(
        { kind: 'login', registryUrl: 'https://api.example.test' },
        {
          fetchImpl,
          credentialsPath,
          sleep: async (ms) => {
            sleeps.push(ms)
          },
          stdout: (line) => logs.push(line),
          stderr: (line) => errors.push(line),
        },
      )
      expect(code).toBe(0)
      expect(sleeps).toEqual([5000, 5000, 10_000])
      expect(logs.join('\n')).toContain('ABCD-EFGH')
      expect(logs.join('\n')).not.toContain(secret)
      expect(errors).toEqual([])
      expect(loadStoredToken('https://api.example.test', { credentialsPath })).toBe(secret)

      const out: string[] = []
      expect(
        runLogoutCommand(
          { kind: 'logout', registryUrl: 'https://api.example.test' },
          { credentialsPath, stdout: (line) => out.push(line) },
        ),
      ).toBe(0)
      expect(loadStoredToken('https://api.example.test', { credentialsPath })).toBeNull()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test('fails cleanly on access_denied and expired_token', async () => {
    for (const [errorCode, expectedText] of [
      ['access_denied', 'denied'],
      ['expired_token', 'expired'],
    ] as const) {
      const errors: string[] = []
      const fetchImpl: typeof fetch = async (input) => {
        if (String(input).endsWith('/device/code')) {
          return new Response(
            JSON.stringify({
              device_code: 'dev_x',
              user_code: 'WXYZ-2345',
              verification_uri: 'https://app.example.test/device',
              expires_in: 60,
              interval: 1,
            }),
            { status: 200 },
          )
        }
        return new Response(JSON.stringify({ error: errorCode }), { status: 400 })
      }
      const code = await runLoginCommand(
        { kind: 'login', registryUrl: 'https://api.example.test' },
        {
          fetchImpl,
          sleep: async () => {},
          stdout: () => {},
          stderr: (line) => errors.push(line),
        },
      )
      expect(code).toBe(1)
      expect(errors.join('\n').toLowerCase()).toContain(expectedText)
    }
  })

  test('runAddCommand falls back to saved login token via child env only', () => {
    const dir = mkdtempSync(join(tmpdir(), 'luva-cli-fallback-'))
    const credentialsPath = join(dir, 'credentials.json')
    const secret = 'luva_pat_saved_login_456'
    saveStoredToken('https://api.example.test', secret, 3600, { credentialsPath })
    writeFileSync(join(dir, 'components.json'), '{}', 'utf8')
    try {
      let seenToken: string | undefined
      const code = runAddCommand(
        {
          kind: 'add',
          slug: 'glass-bubble',
          pro: true,
          yes: false,
          registryUrl: 'https://api.example.test',
        },
        {
          cwd: dir,
          env: {},
          credentialsPath,
          stdout: () => {},
          stderr: () => {},
          spawn: (_cmd, _args, _cwd, childEnv) => {
            seenToken = childEnv.LUVA_TOKEN
            return { status: 0 }
          },
        },
      )
      expect(code).toBe(0)
      expect(seenToken).toBe(secret)
      const savedConfig = readFileSync(join(dir, 'components.json'), 'utf8')
      expect(savedConfig).toContain(TOKEN_PLACEHOLDER)
      expect(savedConfig).not.toContain(secret)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
