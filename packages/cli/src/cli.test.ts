import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CliUsageError, DEFAULT_REGISTRY_URL, parseCliArgs } from './args.js'
import { ensureLuvaRegistryConfig, mergeLuvaRegistryConfig } from './config.js'
import { buildShadcnArgs, runAddCommand } from './runner.js'

const TOKEN_PLACEHOLDER = `\${LUVA_TOKEN}`

describe('parseCliArgs', () => {
  test('returns help and version commands', () => {
    expect(parseCliArgs([])).toEqual({ kind: 'help' })
    expect(parseCliArgs(['--help'])).toEqual({ kind: 'help' })
    expect(parseCliArgs(['-v'])).toEqual({ kind: 'version' })
  })

  test('parses free add with optional version and flags', () => {
    expect(parseCliArgs(['add', 'stone-skip'])).toEqual({
      kind: 'add',
      slug: 'stone-skip',
      pro: false,
      yes: false,
      registryUrl: DEFAULT_REGISTRY_URL,
    })

    expect(
      parseCliArgs(['add', 'stacked-bars@1.2.3', '-y', '--registry-url', 'http://localhost:4000/']),
    ).toEqual({
      kind: 'add',
      slug: 'stacked-bars',
      version: '1.2.3',
      pro: false,
      yes: true,
      registryUrl: 'http://localhost:4000',
    })
  })

  test('supports @luva/<slug> shorthand and --pro flag', () => {
    expect(parseCliArgs(['add', '@luva/glass-bubble'])).toEqual({
      kind: 'add',
      slug: 'glass-bubble',
      pro: true,
      yes: false,
      registryUrl: DEFAULT_REGISTRY_URL,
    })
    expect(parseCliArgs(['add', 'glass-bubble', '--pro']).kind).toBe('add')
  })

  test('rejects invalid slugs, versions, protocols, and unknown flags', () => {
    expect(() => parseCliArgs(['install', 'stone-skip'])).toThrow(CliUsageError)
    expect(() => parseCliArgs(['add', 'Bad_Slug'])).toThrow(CliUsageError)
    expect(() => parseCliArgs(['add', 'stone-skip;rm -rf /'])).toThrow(CliUsageError)
    expect(() => parseCliArgs(['add', 'stone-skip@latest'])).toThrow(CliUsageError)
    expect(() => parseCliArgs(['add', 'stone-skip@'])).toThrow(CliUsageError)
    expect(() => parseCliArgs(['add', 'stone-skip', '--registry-url=http://evil.example'])).toThrow(
      CliUsageError,
    )
    expect(() => parseCliArgs(['add', 'stone-skip', '--unknown'])).toThrow(CliUsageError)
  })
})

describe('mergeLuvaRegistryConfig', () => {
  test('merges @luva placeholder without removing existing keys or registries', () => {
    const existing = {
      style: 'new-york',
      registries: { '@other': { url: 'https://other.example/{name}.json' } },
    }
    const { config, changed } = mergeLuvaRegistryConfig(existing, 'https://api.example.test/')
    expect(changed).toBe(true)
    expect(config.style).toBe('new-york')
    expect(config.registries).toEqual({
      '@other': { url: 'https://other.example/{name}.json' },
      '@luva': {
        url: 'https://api.example.test/r/{name}.json',
        headers: { Authorization: `Bearer ${TOKEN_PLACEHOLDER}` },
      },
    })

    expect(mergeLuvaRegistryConfig(config, 'https://api.example.test').changed).toBe(false)
  })

  test('ensureLuvaRegistryConfig writes file and rejects invalid JSON', () => {
    const dir = mkdtempSync(join(tmpdir(), 'luva-cli-test-'))
    try {
      const res = ensureLuvaRegistryConfig(dir, 'https://api.example.test')
      expect(res.changed).toBe(true)
      const content = readFileSync(res.filePath, 'utf8')
      expect(content).toContain(TOKEN_PLACEHOLDER)
      expect(ensureLuvaRegistryConfig(dir, 'https://api.example.test').changed).toBe(false)

      writeFileSync(res.filePath, '{ broken json', 'utf8')
      expect(() => ensureLuvaRegistryConfig(dir, 'https://api.example.test')).toThrow()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('buildShadcnArgs & runAddCommand', () => {
  test('builds argument arrays for free, pinned, and pro installs', () => {
    expect(
      buildShadcnArgs({
        kind: 'add',
        slug: 'stone-skip',
        pro: false,
        yes: false,
        registryUrl: 'https://api.example.test',
      }),
    ).toEqual(['shadcn@latest', 'add', 'https://api.example.test/r/stone-skip.json'])

    expect(
      buildShadcnArgs({
        kind: 'add',
        slug: 'stacked-bars',
        version: '1.0.0',
        pro: false,
        yes: true,
        registryUrl: 'https://api.example.test',
      }),
    ).toEqual([
      'shadcn@latest',
      'add',
      '--yes',
      'https://api.example.test/r/stacked-bars.json?version=1.0.0',
    ])

    expect(
      buildShadcnArgs({
        kind: 'add',
        slug: 'glass-bubble',
        pro: true,
        yes: false,
        registryUrl: 'https://api.example.test',
      }),
    ).toEqual(['shadcn@latest', 'add', '@luva/glass-bubble'])
  })

  test('refuses Pro install when LUVA_TOKEN is missing without spawning', () => {
    const errors: string[] = []
    let spawned = false
    const code = runAddCommand(
      {
        kind: 'add',
        slug: 'glass-bubble',
        pro: true,
        yes: false,
        registryUrl: 'https://api.example.test',
      },
      {
        env: {},
        stderr: (line) => errors.push(line),
        spawn: () => {
          spawned = true
          return { status: 0 }
        },
      },
    )
    expect(code).toBe(1)
    expect(spawned).toBe(false)
    expect(errors.join('\n')).toContain('LUVA_TOKEN')
  })

  test('Pro install never writes or logs raw LUVA_TOKEN and explains non-zero exits', () => {
    const dir = mkdtempSync(join(tmpdir(), 'luva-cli-pro-'))
    const secret = 'luva_pat_super_secret_value_123'
    const logs: string[] = []
    const errors: string[] = []
    try {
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
          env: { LUVA_TOKEN: secret },
          stdout: (line) => logs.push(line),
          stderr: (line) => errors.push(line),
          spawn: (command, args) => {
            expect(command).toBe('npx')
            expect(args).toEqual(['shadcn@latest', 'add', '@luva/glass-bubble'])
            return { status: 1 }
          },
        },
      )
      expect(code).toBe(1)
      const saved = readFileSync(join(dir, 'components.json'), 'utf8')
      expect(saved).toContain(TOKEN_PLACEHOLDER)
      expect(saved).not.toContain(secret)
      expect(logs.join('\n')).not.toContain(secret)
      expect(errors.join('\n')).toContain('401/403')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
