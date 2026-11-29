import { expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { getCatalogRegistryRelease } from './catalog-registry-release'

const imageAccordion = MOCK_COMPONENTS.find((item) => item.slug === 'image-accordion')
if (!imageAccordion) throw new Error('Expected Image Accordion in the catalog fixture')

test('mock catalog mode does not request a published source release', async () => {
  let requested = false

  const release = await getCatalogRegistryRelease(imageAccordion, 'mock', {
    fetchImpl: async () => {
      requested = true
      return new Response()
    },
  })

  expect(release).toBeNull()
  expect(requested).toBe(false)
})

test('live mode returns only the release matching catalog metadata', async () => {
  const result = await getCatalogRegistryRelease(imageAccordion, 'live', {
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async (input) => {
      expect(String(input)).toBe('https://api.luva.test/registry/image-accordion')
      return Response.json({
        item: {
          slug: 'image-accordion',
          version: '1.0.0',
          files: [{ path: 'image-accordion.tsx', content: 'export function ImageAccordion() {}' }],
        },
      })
    },
  })

  expect(result?.version).toBe('1.0.0')
  expect(result?.files[0]?.path).toBe('image-accordion.tsx')
})
