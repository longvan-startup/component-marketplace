/** The shadcn commands of the install guide and the component sheet, same as the web. */
export type CliRunner = 'npx' | 'bunx' | 'pnpm'

const RUN: Record<CliRunner, string> = {
  npx: 'npx shadcn@latest',
  bunx: 'bunx shadcn@latest',
  pnpm: 'pnpm dlx shadcn@latest',
}
const TOKEN_VARIABLE = 'LUVA_TOKEN'

export const TOKEN_LINE = `${TOKEN_VARIABLE}=cmp_pat_...`

export function freeCommand(webBaseUrl: string, slug: string, runner: CliRunner = 'npx'): string {
  return `${RUN[runner]} add ${webBaseUrl}/api/r/${slug}.json`
}

export function proCommand(slug: string, runner: CliRunner = 'npx'): string {
  return `${RUN[runner]} add @luva/${slug}`
}

export function proConfig(webBaseUrl: string): string {
  return JSON.stringify(
    {
      registries: {
        '@luva': {
          url: `${webBaseUrl}/api/r/{name}.json`,
          headers: { Authorization: `Bearer \${${TOKEN_VARIABLE}}` },
        },
      },
    },
    null,
    2,
  )
}
