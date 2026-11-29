import { expect, test } from 'bun:test'
import { STACKED_BARS_RELEASE } from '../apps/api/src/catalog/registry-releases/register-stacked-bars'
import { MOCK_COMPONENTS } from '../apps/web/mocks/components'

const files = [
  'stacked-bars.tsx',
  'stacked-bars.css',
  'stacked-bars-data.ts',
  'README.md',
  'LICENSE.txt',
]

test('Stacked Bars catalog metadata and source release stay aligned', async () => {
  const component = MOCK_COMPONENTS.find((item) => item.slug === STACKED_BARS_RELEASE.slug)
  if (!component) throw new Error('Stacked Bars mock catalog item is missing.')

  expect(component.latestVersion).toBe(STACKED_BARS_RELEASE.latestVersion)
  expect(component.name).toBe(STACKED_BARS_RELEASE.name)
  expect(component.isPublished).toBe(STACKED_BARS_RELEASE.isPublished)
  expect(component.accessTier).toBe(STACKED_BARS_RELEASE.accessTier)

  const root = new URL('../', import.meta.url)
  for (const path of files) {
    const release = Bun.file(new URL(`apps/api/registry/stacked-bars/1.0.0/${path}`, root))
    expect(await release.exists()).toBe(true)
    if (path.endsWith('.tsx') || path.endsWith('.css') || path.endsWith('-data.ts')) {
      const webPath =
        path === 'stacked-bars-data.ts'
          ? 'apps/web/features/demo/stacked-bars-data.ts'
          : `apps/web/components/catalog/${path}`
      const webSource = Bun.file(new URL(webPath, root))
      const releaseContent = await release.text()
      const webContent = await webSource.text()
      const normalizeImports = (content: string) =>
        content
          .replaceAll("'./stacked-bars-data'", "'../../features/demo/stacked-bars-data'")
          .replace(
            /import\s*\{\s*STACKED_BARS_SAMPLE_DATA,\s*STACKED_BARS_SAMPLE_SERIES,\s*\}\s*from\s*'([^']+)'/,
            "import { STACKED_BARS_SAMPLE_DATA, STACKED_BARS_SAMPLE_SERIES } from '$1'",
          )
      expect(path.endsWith('.tsx') ? normalizeImports(releaseContent) : releaseContent).toBe(
        path.endsWith('.tsx') ? normalizeImports(webContent) : webContent,
      )
    }
  }
})
