import { expect, test } from 'bun:test'
import { freeCommand, proCommand, proConfig } from './install-commands'

test('commands match the web install guide', () => {
  expect(freeCommand('https://luva.example', 'image-accordion')).toBe(
    'npx shadcn@latest add https://luva.example/api/r/image-accordion.json',
  )
  expect(proCommand('glass-bubble')).toBe('npx shadcn@latest add @luva/glass-bubble')
  const config = JSON.parse(proConfig('https://luva.example'))
  expect(config.registries['@luva'].url).toBe('https://luva.example/api/r/{name}.json')
  // biome-ignore lint/suspicious/noTemplateCurlyInString: the CLI fills this in
  expect(config.registries['@luva'].headers.Authorization).toBe('Bearer ${LUVA_TOKEN}')
})

test('follows the chosen package runner', () => {
  expect(freeCommand('https://x.test', 'glass', 'bunx')).toBe(
    'bunx shadcn@latest add https://x.test/api/r/glass.json',
  )
  expect(proCommand('glass', 'pnpm')).toBe('pnpm dlx shadcn@latest add @luva/glass')
})
