/**
 * The prompt a user pastes into an AI agent to install and use a component
 * (issue #542). Everything comes from the catalog row and the release files.
 */

import type { RegistryFile } from '@marketplace/shared'

import { installedExample } from './install-docs'
import type { CatalogRow } from './mapper'

/** The `…Props` declarations of the component's main file, as written there. */
function propsDeclarations(slug: string, files: readonly RegistryFile[]): string {
  const source = files.find((file) => file.path === `${slug}.tsx`)?.content ?? ''
  const found: string[] = []
  for (const match of source.matchAll(/^(?:export )?(?:interface|type) \w*Props\b/gm)) {
    const open = source.indexOf('{', match.index)
    if (open < 0) continue
    let depth = 0
    for (let at = open; at < source.length; at++) {
      if (source[at] === '{') depth++
      if (source[at] === '}' && --depth === 0) {
        found.push(source.slice(match.index, at + 1))
        break
      }
    }
  }
  return found.join('\n\n')
}

function block(language: string, code: string): string[] {
  return ['', `\`\`\`${language}`, code, '```']
}

export function toComponentPrompt(input: {
  row: CatalogRow
  /** Release files of a Free component. Ignored for Pro. */
  files: readonly RegistryFile[]
  webBaseUrl: string
}): string {
  const { row } = input
  const pro = row.accessTier === 'pro'
  const web = input.webBaseUrl.replace(/\/+$/, '')
  const steps: string[][] = [
    ['If the project has no `components.json`, run:', ...block('bash', 'npx shadcn@latest init')],
  ]

  if (pro) {
    steps.push(
      [
        `This is a Pro component. It needs a Pro membership and a personal access token in the \`LUVA_TOKEN\` environment variable. If it is not set, ask me to create one at ${web}/account/security. Never write the token into a file or commit it.`,
      ],
      ['Install the component:', ...block('bash', `npx luva-ui add @luva/${row.slug}`)],
      [
        'The install prints the import line and an example. Use them to add the component to a page.',
      ],
    )
  } else {
    const example = installedExample(row.slug, input.files)
    steps.push(['Install the component:', ...block('bash', `npx luva-ui add ${row.slug}`)])
    if (example) {
      steps.push([
        'Add it to a page like this (change `@/` if the project uses another import alias):',
        ...block('tsx', example),
      ])
    }
  }
  steps.push([
    'Check the result: run the build of the project, fix any error, then open the page and confirm the component renders.',
  ])

  const lines = [
    `# Add "${row.name}" to this project`,
    '',
    `> ${row.description ?? row.name}`,
    '',
    'Requirements: React 19 and Tailwind CSS v4.',
    '',
    '## Steps',
    ...steps.flatMap(([first = '', ...rest], index) => ['', `${index + 1}. ${first}`, ...rest]),
  ]

  const props = pro ? '' : propsDeclarations(row.slug, input.files)
  if (props) lines.push('', '## Props', ...block('ts', props))
  lines.push('', `Live demo and details: ${web}/components?open=${row.slug}`)
  return `${lines.join('\n')}\n`
}
