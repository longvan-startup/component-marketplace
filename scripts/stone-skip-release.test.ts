import { expect, test } from 'bun:test'
import { STONE_SKIP_RELEASE } from '../apps/api/src/catalog/registry-releases/register-stone-skip'
import { MOCK_COMPONENTS } from '../apps/web/mocks/components'

const paths = [
  'stone-skip.tsx',
  'stone-skip.css',
  'stone-skip-physics.ts',
  'stone-skip-scene.tsx',
  'README.md',
  'LICENSE.txt',
  'THIRD_PARTY.md',
]

test('Stone Skip catalog metadata and registry release stay aligned', async () => {
  const component = MOCK_COMPONENTS.find((item) => item.slug === STONE_SKIP_RELEASE.slug)
  if (!component) throw new Error('Stone Skip mock catalog item is missing.')

  expect(component.latestVersion).toBe(STONE_SKIP_RELEASE.latestVersion)
  expect(component.name).toBe(STONE_SKIP_RELEASE.name)
  expect(component.isPublished).toBe(STONE_SKIP_RELEASE.isPublished)

  const root = new URL('../', import.meta.url)
  for (const path of paths) {
    const release = Bun.file(new URL(`apps/api/registry/stone-skip/1.0.0/${path}`, root))
    expect(await release.exists()).toBe(true)
    if (path.endsWith('.tsx') || path.endsWith('.css') || path.endsWith('-physics.ts')) {
      const webSource = Bun.file(new URL(`apps/web/components/catalog/${path}`, root))
      expect(await release.text()).toBe(await webSource.text())
    }
  }
})
