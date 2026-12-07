import { expect, test } from 'bun:test'
import {
  absoluteApiUrl,
  freeInstallCommand,
  proInstallCommand,
  proRegistryConfig,
} from './registry-install-command'

test('a same-origin API path gets the page origin, an absolute URL stays as it is', () => {
  expect(absoluteApiUrl('/api', 'https://luva.test')).toBe('https://luva.test/api')
  expect(absoluteApiUrl('/api/', 'https://luva.test/')).toBe('https://luva.test/api')
  expect(absoluteApiUrl('https://api.luva.test/', 'https://luva.test')).toBe(
    'https://api.luva.test',
  )
})

test('the Free command points at the shadcn item URL of the latest version', () => {
  const command = freeInstallCommand({
    apiUrl: 'https://api.luva.test',
    slug: 'stone-skip',
    latestVersion: '1.0.0',
  })
  expect(command).toBe('npx shadcn@latest add https://api.luva.test/r/stone-skip.json')
})

test('the Free command pins a version only when it is not the latest', () => {
  const base = { apiUrl: 'https://api.luva.test', slug: 'stone-skip', latestVersion: '1.2.0' }
  expect(freeInstallCommand({ ...base, version: '1.2.0' })).not.toContain('version=')
  expect(freeInstallCommand({ ...base, version: '1.0.0' })).toBe(
    'npx shadcn@latest add https://api.luva.test/r/stone-skip.json?version=1.0.0',
  )
})

test('the Pro snippet keeps the token in a variable, never a value', () => {
  const config = JSON.parse(proRegistryConfig('https://api.luva.test'))
  expect(config.registries['@luva'].url).toBe('https://api.luva.test/r/{name}.json')
  // biome-ignore lint/suspicious/noTemplateCurlyInString: the literal placeholder is what the user types into components.json
  expect(config.registries['@luva'].headers.Authorization).toBe('Bearer ${LUVA_TOKEN}')
  expect(proInstallCommand('glass-bubble')).toBe('npx shadcn@latest add @luva/glass-bubble')
})
