import { expect, test } from 'bun:test'
import {
  STONE_SKIP_LATEST_FILES,
  STONE_SKIP_RELEASE,
} from '../apps/api/src/catalog/registry-releases/register-stone-skip'
import { MOCK_COMPONENTS } from '../apps/web/mocks/components'

const DOCS = new Set(['README.md', 'LICENSE.txt', 'THIRD_PARTY.md'])

test('Stone Skip catalog metadata and registry release stay aligned', async () => {
  const component = MOCK_COMPONENTS.find((item) => item.slug === STONE_SKIP_RELEASE.slug)
  if (!component) throw new Error('Stone Skip mock catalog item is missing.')

  expect(component.latestVersion).toBe(STONE_SKIP_RELEASE.latestVersion)
  expect(component.name).toBe(STONE_SKIP_RELEASE.name)
  expect(component.isPublished).toBe(STONE_SKIP_RELEASE.isPublished)

  const root = new URL('../', import.meta.url)
  const version = STONE_SKIP_RELEASE.latestVersion
  for (const path of STONE_SKIP_LATEST_FILES) {
    const release = Bun.file(new URL(`apps/api/registry/stone-skip/${version}/${path}`, root))
    expect(await release.exists()).toBe(true)
    if (DOCS.has(path)) continue
    // The released source is the web source, byte for byte.
    const webSource = Bun.file(new URL(`packages/web-kit/src/catalog/stone-skip/${path}`, root))
    expect(await release.text()).toBe(await webSource.text())
  }
})
