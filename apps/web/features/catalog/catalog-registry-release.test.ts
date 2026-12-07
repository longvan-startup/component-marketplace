import { expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { getCatalogRegistryRelease } from './catalog-registry-release'

const imageAccordion = MOCK_COMPONENTS.find((item) => item.slug === 'image-accordion')
const glassBubble = MOCK_COMPONENTS.find((item) => item.accessTier === 'pro')
if (!imageAccordion) throw new Error('Expected Image Accordion in the catalog fixture')
if (!glassBubble) throw new Error('Expected a Pro component in the catalog fixture')

const releaseBody = (slug: string, version: string) => ({
  item: { slug, version, files: [{ path: `${slug}.tsx`, content: 'export const x = 1' }] },
})

test('mock catalog mode does not request a published source release', async () => {
  let requested = false

  const result = await getCatalogRegistryRelease(imageAccordion, 'mock', {
    fetchImpl: async () => {
      requested = true
      return new Response()
    },
  })

  expect(result.status).toBe('mock')
  expect(requested).toBe(false)
})

test('live mode returns only the release matching catalog metadata', async () => {
  const result = await getCatalogRegistryRelease(imageAccordion, 'live', {
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async (input) => {
      expect(String(input)).toBe('https://api.luva.test/registry/image-accordion')
      return Response.json(releaseBody('image-accordion', '1.0.0'))
    },
  })

  expect(result.status).toBe('ready')
  if (result.status !== 'ready') return
  expect(result.release.version).toBe('1.0.0')
  expect(result.release.files[0]?.path).toBe('image-accordion.tsx')
})

test('a release that differs from the catalog metadata is unavailable', async () => {
  const result = await getCatalogRegistryRelease(imageAccordion, 'live', {
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async () => Response.json(releaseBody('image-accordion', '9.9.9')),
  })

  expect(result.status).toBe('unavailable')
})

test('a Pro component is requested with the session cookie and shown when the API allows it', async () => {
  let credentials: RequestCredentials | undefined
  const result = await getCatalogRegistryRelease(glassBubble, 'live', {
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async (input, init) => {
      credentials = init?.credentials
      expect(String(input)).toBe(`https://api.luva.test/registry/${glassBubble.slug}`)
      return Response.json(releaseBody(glassBubble.slug, glassBubble.latestVersion))
    },
  })

  expect(credentials).toBe('include')
  expect(result.status).toBe('ready')
})

test('a Pro component answers 401 as sign in needed and 403 as membership needed', async () => {
  const answer = (status: number) =>
    getCatalogRegistryRelease(glassBubble, 'live', {
      publicApiUrl: 'https://api.luva.test',
      fetchImpl: async () => new Response('{}', { status }),
    })

  expect((await answer(401)).status).toBe('unauthenticated')
  expect((await answer(403)).status).toBe('membership-required')
  expect((await answer(500)).status).toBe('unavailable')
})

test('a network failure is unavailable, not restricted', async () => {
  const result = await getCatalogRegistryRelease(glassBubble, 'live', {
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async () => {
      throw new TypeError('offline')
    },
  })

  expect(result.status).toBe('unavailable')
})
