import type { RegistryFile } from '@marketplace/shared'

/** The first ```tsx block of a release README, or the main export when there is no README. */
function usageExample(slug: string, files: readonly RegistryFile[]): string | undefined {
  const readme = files.find((file) => file.path === 'README.md')
  const example = readme?.content.match(/```tsx\r?\n([\s\S]*?)```/)?.[1]?.trim()
  if (example) return example

  const entry = files.find((file) => file.path === `${slug}.tsx`)
  const name = entry?.content.match(/^export (?:function|const) ([A-Z]\w*)/m)?.[1]
  return name ? `import { ${name} } from './${slug}'\n\n<${name} />` : undefined
}

/**
 * The release example with its `./` imports rewritten to the folder that
 * `toShadcnRegistryItem` installs into.
 */
export function installedExample(slug: string, files: readonly RegistryFile[]): string | undefined {
  const example = usageExample(slug, files)
  if (!example) return undefined
  // Next.js only accepts a function prop from a client component.
  const directive = example.includes('=>') ? "'use client'\n\n" : ''
  return `${directive}${example.replace(/(['"])\.\//g, `$1@/components/luva/${slug}/`)}`
}

/**
 * The message shadcn prints after an install: where the files are and how to
 * import them.
 */
export function toInstallDocs(input: {
  slug: string
  files: readonly RegistryFile[]
  /** Address of the marketplace site, for the props link. */
  webBaseUrl: string
}): string | undefined {
  const { slug } = input
  const code = installedExample(slug, input.files)
  if (!code) return undefined

  const web = input.webBaseUrl.replace(/\/+$/, '')
  return [
    'How to use it (replace @/ if your project has another import alias):',
    '',
    code,
    '',
    `Props and live demo: ${web}/components?open=${slug}`,
  ].join('\n')
}
