type ProbeResult = { path: string; passed: boolean }

/** Published by migrations 0009 (first four) and 0012 (seven craft components); 0013 adds Free 1.1.0 releases. */
const SEEDED_SLUGS = [
  'glass-bubble',
  'image-accordion',
  'stacked-bars',
  'stone-skip',
  'command-vault',
  'market-candle-chart',
  'metallic-card',
  'paper-fold',
  'split-flap',
  'vernier-ruler',
  'vinyl-sleeve',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object'
}

function hasSeededCatalog(body: unknown): boolean {
  if (!isRecord(body) || !Array.isArray(body.items)) return false
  const items = body.items
  if (!items.every(isRecord)) return false

  const slugs = new Set(items.map((item) => item.slug))
  const glassBubble = items.find((item) => item.slug === 'glass-bubble')
  const price = glassBubble && isRecord(glassBubble.price) ? glassBubble.price : null

  return (
    body.page === 1 &&
    body.pageSize === 12 &&
    body.total === SEEDED_SLUGS.length &&
    items.length === SEEDED_SLUGS.length &&
    SEEDED_SLUGS.every((slug) => slugs.has(slug)) &&
    glassBubble?.accessTier === 'pro' &&
    glassBubble.requiresPaymentForUpdate === false &&
    price?.amountMinor === 0 &&
    price.currency === 'VND'
  )
}

const FREE_RELEASES = [
  {
    slug: 'image-accordion',
    version: '1.0.0',
    file: 'image-accordion.tsx',
    exportName: 'ImageAccordion',
  },
  { slug: 'stone-skip', version: '1.1.0', file: 'stone-skip.tsx', exportName: 'StoneSkip' },
  { slug: 'stacked-bars', version: '1.1.0', file: 'stacked-bars.tsx', exportName: 'StackedBars' },
] as const

function isFreeRelease(release: (typeof FREE_RELEASES)[number], body: unknown): boolean {
  const { slug, version, file, exportName } = release
  if (!isRecord(body) || !isRecord(body.item) || !Array.isArray(body.item.files)) return false
  const item = body.item
  const source = item.files.find(
    (entry) => isRecord(entry) && entry.path === file && typeof entry.content === 'string',
  )
  return (
    item.slug === slug &&
    item.version === version &&
    isRecord(source) &&
    source.content.includes(`export function ${exportName}`)
  )
}

function isProInstallBlocked(body: unknown): boolean {
  if (!isRecord(body) || body.code !== 'UNAUTHENTICATED') return false
  return !JSON.stringify(body).includes('export function GlassBubble')
}

function isGlassBubbleDetail(body: unknown): boolean {
  if (!isRecord(body) || !isRecord(body.item)) return false
  const item = body.item
  if (!isRecord(item.price)) return false
  return (
    item.slug === 'glass-bubble' &&
    item.accessTier === 'pro' &&
    item.requiresPaymentForUpdate === false &&
    item.price.amountMinor === 0 &&
    item.price.currency === 'VND'
  )
}

/** Check the migrated catalog seed and missing slugs in the isolated database. */
export async function probeCatalog(baseUrl: string): Promise<ProbeResult[]> {
  const checks = [
    {
      path: '/components',
      status: 200,
      valid: hasSeededCatalog,
    },
    {
      path: '/components/glass-bubble',
      status: 200,
      valid: isGlassBubbleDetail,
    },
    {
      path: '/components/__smoke__',
      status: 404,
      valid: (body: unknown) => isRecord(body) && body.code === 'NOT_FOUND',
    },
    {
      path: '/components/smoke-not-found',
      status: 404,
      valid: (body: unknown) => isRecord(body) && body.code === 'NOT_FOUND',
    },
    ...FREE_RELEASES.map((release) => ({
      path: `/registry/${release.slug}`,
      status: 200,
      valid: (body: unknown) => isFreeRelease(release, body),
    })),
    {
      path: '/registry/glass-bubble',
      status: 401,
      valid: isProInstallBlocked,
    },
  ]

  const results: ProbeResult[] = []
  for (const check of checks) {
    try {
      const response = await fetch(`${baseUrl}${check.path}`, { signal: AbortSignal.timeout(5000) })
      const body: unknown = await response.json()
      results.push({
        path: check.path,
        passed: response.status === check.status && check.valid(body),
      })
    } catch {
      results.push({ path: check.path, passed: false })
    }
  }
  return results
}

if (import.meta.main) {
  const results = await probeCatalog('http://127.0.0.1:4000')
  for (const result of results) {
    console.log(`${result.passed ? 'PASS' : 'FAIL'}: Docker runtime — GET ${result.path}`)
  }
  if (results.some((result) => !result.passed)) process.exitCode = 1
}
