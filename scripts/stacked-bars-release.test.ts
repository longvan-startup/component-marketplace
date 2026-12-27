import { expect, test } from 'bun:test'
import {
  STACKED_BARS_LATEST_FILES,
  STACKED_BARS_RELEASE,
} from '../apps/api/src/catalog/registry-releases/register-stacked-bars'
import { MOCK_COMPONENTS } from '../apps/web/mocks/components'

const DOCS = new Set(['README.md', 'LICENSE.txt', 'THIRD_PARTY.md'])

test('Stacked Bars catalog metadata and registry release stay aligned', async () => {
  const component = MOCK_COMPONENTS.find((item) => item.slug === STACKED_BARS_RELEASE.slug)
  if (!component) throw new Error('Stacked Bars mock catalog item is missing.')

  expect(component.latestVersion).toBe(STACKED_BARS_RELEASE.latestVersion)
  expect(component.name).toBe(STACKED_BARS_RELEASE.name)
  expect(component.isPublished).toBe(STACKED_BARS_RELEASE.isPublished)
  expect(component.accessTier).toBe(STACKED_BARS_RELEASE.accessTier)

  const root = new URL('../', import.meta.url)
  const version = STACKED_BARS_RELEASE.latestVersion
  for (const path of STACKED_BARS_LATEST_FILES) {
    const release = Bun.file(new URL(`apps/api/registry/stacked-bars/${version}/${path}`, root))
    expect(await release.exists()).toBe(true)
    if (DOCS.has(path)) continue
    // The released source is the web source, byte for byte.
    const webSource = Bun.file(new URL(`packages/web-kit/src/catalog/stacked-bars/${path}`, root))
    expect(await release.text()).toBe(await webSource.text())
  }
})
