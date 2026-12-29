import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import packageJson from '../package.json'
import { resolveNpx } from './runner.js'

const NODE = join('/opt', 'node', 'node.exe')
const bundled = join('/opt', 'node', 'node_modules', 'npm', 'bin', 'npx-cli.js')

describe('resolveNpx', () => {
  test('calls npx by name outside Windows', () => {
    expect(resolveNpx(['a'], 'linux', {}, NODE)).toEqual({ command: 'npx', args: ['a'] })
  })

  test('runs npx-cli.js through Node on Windows, never npx.cmd', () => {
    expect(resolveNpx(['a'], 'win32', {}, NODE)).toEqual({ command: NODE, args: [bundled, 'a'] })
  })

  test('prefers the npm that started the CLI, and ignores other package managers', () => {
    const npmCli = join('/users', 'npm', 'bin', 'npm-cli.js')
    expect(resolveNpx([], 'win32', { npm_execpath: npmCli }, NODE).args).toEqual([
      join('/users', 'npm', 'bin', 'npx-cli.js'),
    ])
    expect(resolveNpx([], 'win32', { npm_execpath: join('/bun', 'bun.exe') }, NODE).args).toEqual([
      bundled,
    ])
  })
})

test('the printed version is the published one', () => {
  const run = Bun.spawnSync(['bun', join(import.meta.dir, 'index.ts'), '--version'])
  expect(run.stdout.toString().trim()).toBe(packageJson.version)
})
