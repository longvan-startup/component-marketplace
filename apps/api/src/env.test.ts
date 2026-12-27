/**
 * env validation tests (issue #29 §A).
 *
 * parseApiEnv phải: nhận config hợp lệ (kể cả thiếu DATABASE_URL/CORS), từ
 * chối giá trị sai với message chỉ nêu TÊN biến (không lộ giá trị), và
 * normalize CSV origins.
 */

import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { ApiConfigError, applyDotEnvFile, parseApiEnv, resolveRootDotEnvPath } from './env'

describe('parseApiEnv', () => {
  test('config mặc định hợp lệ khi env rỗng (PORT 4000, dev, không DB)', () => {
    const env = parseApiEnv({})
    expect(env.PORT).toBe(4000)
    expect(env.NODE_ENV).toBe('development')
    expect(env.DATABASE_URL).toBeUndefined()
    expect(env.CORS_ORIGINS).toBeUndefined()
    expect(env.DB_POOL_MAX).toBeUndefined()
    expect(env.DB_POOL_IDLE_TIMEOUT).toBeUndefined()
  })

  test('PORT/NODE_ENV/URL hợp lệ được giữ đúng', () => {
    const env = parseApiEnv({
      PORT: '8888',
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://postgres:secret@db.internal:5432/app',
      CORS_ORIGINS: 'https://a.example, https://b.example',
      BETTER_AUTH_SECRET: 'test-secret-with-at-least-32-characters-long',
      BETTER_AUTH_URL: 'https://api.example.com',
    })
    expect(env.PORT).toBe(8888)
    expect(env.NODE_ENV).toBe('production')
    expect(env.DATABASE_URL).toBe('postgresql://postgres:secret@db.internal:5432/app')
    // CSV + whitespace được normalize thành exact-match list.
    expect(env.CORS_ORIGINS).toEqual(['https://a.example', 'https://b.example'])
    expect(env.BETTER_AUTH_SECRET).toBe('test-secret-with-at-least-32-characters-long')
    expect(env.BETTER_AUTH_URL).toBe('https://api.example.com')
  })

  test('AUTH_TRUSTED_ORIGINS nhận danh sách origin chính xác', () => {
    expect(parseApiEnv({ AUTH_TRUSTED_ORIGINS: ' ' }).AUTH_TRUSTED_ORIGINS).toBeUndefined()
    const env = parseApiEnv({
      AUTH_TRUSTED_ORIGINS: 'https://admin.example, http://localhost:3001',
    })
    expect(env.AUTH_TRUSTED_ORIGINS).toEqual(['https://admin.example', 'http://localhost:3001'])
    expect(env.CORS_ORIGINS).toBeUndefined()
  })

  test.each([
    'https://*.vercel.app',
    'https://admin.example/',
    'https://admin.example/login',
    'https://user:pw@admin.example',
    'admin.example',
    'luva://admin',
  ])('AUTH_TRUSTED_ORIGINS từ chối %s, không in giá trị', (origin) => {
    let message = ''
    try {
      parseApiEnv({ AUTH_TRUSTED_ORIGINS: `https://ok.example,${origin}` })
    } catch (error) {
      message = (error as ApiConfigError).message
    }
    expect(message).toContain('AUTH_TRUSTED_ORIGINS')
    expect(message).not.toContain(origin)
  })

  test('PORT sai loại ⇒ ApiConfigError nêu TÊN biến, KHÔNG in giá trị', () => {
    let captured: unknown
    try {
      parseApiEnv({ PORT: 'foo' })
      captured = 'no-throw'
    } catch (error) {
      captured = error
    }
    expect(captured).toBeInstanceOf(ApiConfigError)
    const message = (captured as ApiConfigError).message
    expect(message).toContain('PORT')
    expect(message).not.toContain('foo')
  })

  test('PORT ngoài biên (0 / 70000) ⇒ lỗi', () => {
    expect(() => parseApiEnv({ PORT: '0' })).toThrow(ApiConfigError)
    expect(() => parseApiEnv({ PORT: '70000' })).toThrow(ApiConfigError)
  })

  test('NODE_ENV ngoài enum ⇒ lỗi', () => {
    expect(() => parseApiEnv({ NODE_ENV: 'chaotic' })).toThrow(ApiConfigError)
  })

  test('DATABASE_URL sai scheme ⇒ lỗi (khó dò sâu nếu đã set thì phải chuẩn)', () => {
    expect(() => parseApiEnv({ DATABASE_URL: 'mysql://...@x/y' })).toThrow(ApiConfigError)
    // Chuỗi rỗng coi như "không cấu hình" — phải được chấp nhận (degraded).
    const env = parseApiEnv({ DATABASE_URL: '' })
    expect(env.DATABASE_URL).toBeUndefined()
  })

  test('Better Auth secret/url được validate mà không lộ giá trị', () => {
    expect(() => parseApiEnv({ BETTER_AUTH_SECRET: 'short' })).toThrow(ApiConfigError)
    expect(() => parseApiEnv({ BETTER_AUTH_URL: 'ftp://auth.example.com' })).toThrow(ApiConfigError)

    try {
      parseApiEnv({ BETTER_AUTH_SECRET: 'short' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      expect((error as ApiConfigError).message).not.toContain('short')
    }
  })

  test('DB_POOL_MAX và DB_POOL_IDLE_TIMEOUT hợp lệ được giữ, giá trị sai không lộ ra message', () => {
    const env = parseApiEnv({ DB_POOL_MAX: '10', DB_POOL_IDLE_TIMEOUT: '20' })
    expect(env.DB_POOL_MAX).toBe(10)
    expect(env.DB_POOL_IDLE_TIMEOUT).toBe(20)

    try {
      parseApiEnv({ DB_POOL_MAX: '99' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      expect((error as ApiConfigError).message).not.toContain('99')
      expect((error as ApiConfigError).message).toContain('DB_POOL_MAX')
    }

    try {
      parseApiEnv({ DB_POOL_IDLE_TIMEOUT: 'nope' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      expect((error as ApiConfigError).message).not.toContain('nope')
    }
  })

  test('TRUST_PROXY_HOPS chấp nhận 0..5 và từ chối giá trị ngoài ngưỡng không lộ giá trị', () => {
    expect(parseApiEnv({}).TRUST_PROXY_HOPS).toBeUndefined()
    expect(parseApiEnv({ TRUST_PROXY_HOPS: '0' }).TRUST_PROXY_HOPS).toBe(0)
    expect(parseApiEnv({ TRUST_PROXY_HOPS: '1' }).TRUST_PROXY_HOPS).toBe(1)

    for (const invalid of ['6', '-1', 'abc']) {
      try {
        parseApiEnv({ TRUST_PROXY_HOPS: invalid })
        expect.unreachable()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiConfigError)
        expect((error as ApiConfigError).message).toContain('TRUST_PROXY_HOPS')
        expect((error as ApiConfigError).message).not.toContain(invalid)
      }
    }
  })

  test('STORAGE_MODE defaults to local and requires core S3_* vars when set to s3', () => {
    expect(parseApiEnv({}).STORAGE_MODE).toBe('local')

    try {
      parseApiEnv({ STORAGE_MODE: 's3' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      const message = (error as ApiConfigError).message
      expect(message).toContain('S3_ENDPOINT')
      expect(message).toContain('S3_REGION')
      expect(message).toContain('S3_ACCESS_KEY_ID')
      expect(message).toContain('S3_SECRET_ACCESS_KEY')
    }

    const s3Env = parseApiEnv({
      STORAGE_MODE: 's3',
      S3_ENDPOINT: 'https://example.r2.cloudflarestorage.com',
      S3_REGION: 'auto',
      S3_ACCESS_KEY_ID: 'key-id',
      S3_SECRET_ACCESS_KEY: 'super-secret-value',
      S3_FORCE_PATH_STYLE: 'false',
      S3_BUCKET_MEDIA: 'luva-media',
      MEDIA_PUBLIC_BASE_URL: 'https://media.luva-ui.dev',
    })
    expect(s3Env.STORAGE_MODE).toBe('s3')
    expect(s3Env.S3_FORCE_PATH_STYLE).toBe(false)
    expect(s3Env.MEDIA_PUBLIC_BASE_URL).toBe('https://media.luva-ui.dev')

    try {
      parseApiEnv({
        STORAGE_MODE: 's3',
        S3_ENDPOINT: 'https://user:pass@example.r2.cloudflarestorage.com',
        S3_REGION: 'auto',
        S3_ACCESS_KEY_ID: 'k',
        S3_SECRET_ACCESS_KEY: 's',
      })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      expect((error as ApiConfigError).message).not.toContain('pass')
      expect((error as ApiConfigError).message).toContain('S3_ENDPOINT')
    }
  })

  test('production có database thì bắt buộc BETTER_AUTH_SECRET và BETTER_AUTH_URL', () => {
    expect(() =>
      parseApiEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://postgres:password@db.internal:5432/app',
      }),
    ).toThrow(ApiConfigError)
  })

  test('biến lạ không bị từ chối (Vercel/compose inject nhiều biến)', () => {
    const env = parseApiEnv({ VERCEL: '1', SOME_RANDOM: 'x' })
    expect(env.PORT).toBe(4000)
  })

  test('message lỗi không chứa DATABASE_URL khi nó sai scheme', () => {
    try {
      parseApiEnv({ DATABASE_URL: 'junk' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiConfigError)
      expect((error as ApiConfigError).message).not.toContain('junk')
    }
  })
})

describe('applyDotEnvFile (issue #70)', () => {
  test('fill-only: key đã có (kể cả rỗng) KHÔNG bị ghi đè', () => {
    const dir = mkdtempSync(`${tmpdir()}/env-test-`)
    const file = join(dir, '.env')
    writeFileSync(file, 'FRESH_KEY=hello\nEXISTING_KEY=new-value\n', 'utf8')
    const target: Record<string, string | undefined> = { EXISTING_KEY: '' }
    const count = applyDotEnvFile(file, target)
    expect(count).toBe(1) // chỉ FRESH_KEY
    expect(target.FRESH_KEY).toBe('hello')
    expect(target.EXISTING_KEY).toBe('') // env thật thắng, kể cả rỗng
    rmSync(dir, { recursive: true, force: true })
  })

  test('bỏ qua comment/trống/line sai định dạng/key sai identifier; strip quotes', () => {
    const dir = mkdtempSync(`${tmpdir()}/env-test-`)
    const file = join(dir, '.env')
    writeFileSync(
      file,
      [
        '# comment line',
        '',
        '   ',
        'NO_EQUALS_SIGN_HERE',
        '=starts-with-equals',
        'BAD-KEY=1',
        'QUOTED="hello world"',
        "SINGLE='goodbye'",
        'GOOD=x',
      ].join('\n'),
      'utf8',
    )
    const target: Record<string, string | undefined> = {}
    const count = applyDotEnvFile(file, target)
    expect(count).toBe(3) // QUOTED, SINGLE, GOOD
    expect(target.QUOTED).toBe('hello world')
    expect(target.SINGLE).toBe('goodbye')
    expect(target.GOOD).toBe('x')
    rmSync(dir, { recursive: true, force: true })
  })

  test('file không tồn tại ⇒ im lặng trả 0 (không throw)', () => {
    expect(applyDotEnvFile('/nonexistent-dir-1a2b3c/.env', {})).toBe(0)
  })

  test('resolveRootDotEnvPath uses the repo root for src and dist despite a nearer .env', () => {
    const workspace = mkdtempSync(`${tmpdir()}/env-root-`)
    try {
      const repoRoot = join(workspace, 'repo')
      const apiDir = join(repoRoot, 'apps', 'api')
      const srcDir = join(apiDir, 'src')
      const distDir = join(apiDir, 'dist')
      for (const dir of [srcDir, distDir]) mkdirSync(dir, { recursive: true })

      const rootDotEnv = join(repoRoot, '.env')
      writeFileSync(rootDotEnv, 'ROOT_ONLY=root-value\n', 'utf8')
      writeFileSync(join(apiDir, '.env'), 'NEARER_ONLY=api-value\n', 'utf8')

      expect(resolveRootDotEnvPath(srcDir)).toBe(rootDotEnv)
      expect(resolveRootDotEnvPath(distDir)).toBe(rootDotEnv)

      const target: Record<string, string | undefined> = {}
      expect(applyDotEnvFile(resolveRootDotEnvPath(srcDir), target)).toBe(1)
      expect(target.ROOT_ONLY).toBe('root-value')
      expect(target.NEARER_ONLY).toBeUndefined()
    } finally {
      rmSync(workspace, { recursive: true, force: true })
    }
  })

  test('resolveRootDotEnvPath does not use an ancestor .env when repo root has none', () => {
    const workspace = mkdtempSync(`${tmpdir()}/env-no-root-`)
    try {
      const repoRoot = join(workspace, 'repo')
      const srcDir = join(repoRoot, 'apps', 'api', 'src')
      mkdirSync(srcDir, { recursive: true })
      writeFileSync(join(workspace, '.env'), 'OUTSIDE_REPO=must-not-load\n', 'utf8')

      expect(resolveRootDotEnvPath(srcDir)).toBe('')
      const target: Record<string, string | undefined> = {}
      expect(applyDotEnvFile(resolveRootDotEnvPath(srcDir), target)).toBe(0)
      expect(target.OUTSIDE_REPO).toBeUndefined()
    } finally {
      rmSync(workspace, { recursive: true, force: true })
    }
  })
})
