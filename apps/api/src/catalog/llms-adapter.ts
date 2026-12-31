import { catalogSlugSchema, type RegistryFile } from '@marketplace/shared'

import { ApiHttpError } from '../errors'
import type { CatalogRow } from './mapper'

const CATEGORY_LABELS: Record<CatalogRow['category'], string> = {
  animation: 'Animation',
  'react-component': 'React Component',
  tool: 'Tool',
}

const CATEGORY_ORDER: CatalogRow['category'][] = ['animation', 'react-component', 'tool']

/** Parses `/r/:slug.md` parameter, returning validated slug or throwing 404. */
export function parseShadcnSlugMdParam(rawParam: unknown): string {
  if (typeof rawParam !== 'string' || !rawParam.endsWith('.md')) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  const candidate = rawParam.slice(0, -'.md'.length)
  const parsed = catalogSlugSchema.safeParse(candidate)
  if (!parsed.success) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  return parsed.data
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '')
}

function inferCodeFenceLang(filePath: string): string {
  const lower = filePath.toLowerCase()
  if (lower.endsWith('.tsx')) return 'tsx'
  if (lower.endsWith('.ts')) return 'ts'
  if (lower.endsWith('.jsx')) return 'jsx'
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'js'
  if (lower.endsWith('.css')) return 'css'
  if (lower.endsWith('.json')) return 'json'
  return ''
}

/** Formats published catalog rows as an AI-native `llms.txt` index. */
export function toLlmsTxt(rows: CatalogRow[], baseUrl: string): string {
  const root = normalizeBaseUrl(baseUrl)
  const lines: string[] = [
    '# Luva UI',
    '',
    '> Component marketplace and shadcn-compatible registry for React UI components, animations, and developer tools. Free components are MIT licensed.',
    '',
    '## Registry & CLI',
    '',
    `- Registry index: ${root}/r/registry.json`,
    `- Install Free components: \`npx shadcn@latest add ${root}/r/<slug>.json\``,
    '- Pro components require an active Pro membership and Personal Access Token / authenticated CLI session.',
  ]

  for (const category of CATEGORY_ORDER) {
    const items = rows.filter((row) => row.category === category)
    if (items.length === 0) continue

    lines.push('', `## ${CATEGORY_LABELS[category]}`, '')
    for (const row of items) {
      const summary = row.description ?? row.name
      lines.push(
        `- [${row.name}](${root}/r/${row.slug}.md) (\`${row.slug}\`, ${row.accessTier}, v${row.latestVersion}): ${summary}`,
      )
    }
  }

  return `${lines.join('\n')}\n`
}

/** Formats a published component as Markdown for AI agents (`GET /r/:slug.md`). */
export function toComponentMarkdown(input: {
  row: CatalogRow
  baseUrl: string
  files?: RegistryFile[]
}): string {
  const { row } = input
  const root = normalizeBaseUrl(input.baseUrl)
  const summary = row.description ?? row.name

  const lines: string[] = [
    `# ${row.name}`,
    '',
    `> ${summary}`,
    '',
    '## Metadata',
    '',
    `- Slug: \`${row.slug}\``,
    `- Category: \`${row.category}\``,
    `- Access Tier: \`${row.accessTier}\``,
    `- Latest Version: \`${row.latestVersion}\``,
  ]

  if (row.tags.length > 0) {
    lines.push(`- Tags: ${row.tags.map((tag) => `\`${tag}\``).join(', ')}`)
  }
  lines.push(
    row.accessTier === 'pro'
      ? '- License: Luva Pro License if the release ships it as LICENSE.txt, otherwise MIT'
      : '- License: MIT',
  )

  lines.push(
    '',
    '## Installation',
    '',
    '```bash',
    `npx shadcn@latest add ${root}/r/${row.slug}.json`,
    '```',
  )

  lines.push('', `Ready-made prompt for AI agents: ${root}/r/${row.slug}.prompt.md`)

  if (row.accessTier === 'pro') {
    lines.push(
      '',
      '> Note: This is a **Pro** component. An active Pro membership and Personal Access Token (`Authorization: Bearer <token>`) are required to fetch source files from `/r/' +
        row.slug +
        '.json`.',
    )
    return `${lines.join('\n')}\n`
  }

  // Defense-in-depth: only free components ever include source files.
  if (input.files && input.files.length > 0) {
    lines.push('', '## Files')
    for (const file of input.files) {
      const lang = inferCodeFenceLang(file.path)
      lines.push('', `### \`${file.path}\``, '', `\`\`\`${lang}`, file.content.trimEnd(), '```')
    }
  }

  return `${lines.join('\n')}\n`
}
