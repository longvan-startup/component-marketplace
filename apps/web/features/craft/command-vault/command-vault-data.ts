/** Package-manager prefixes and mechanical cipher-step helper for KineticCommandVault. */

export const PM_PREFIX = {
  bun: 'bunx shadcn@latest add',
  pnpm: 'pnpm dlx shadcn@latest add',
  npm: 'npx shadcn@latest add',
  yarn: 'yarn dlx shadcn@latest add',
} as const

export type PackageManager = keyof typeof PM_PREFIX
export const PM_LIST: readonly PackageManager[] = ['bun', 'pnpm', 'npm', 'yarn']
export const SLUG_TARGET = '@luva/vernier-ruler'

const CIPHER_POOL = 'abcdefghijklmnopqrstuvwxyz/@'

export function scrambleFrame(target: string, progress: number): string {
  let text = ''
  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i] ?? ''
    text +=
      ch === ' ' || i < progress * target.length
        ? ch
        : (CIPHER_POOL[Math.floor(Math.random() * CIPHER_POOL.length)] ?? ch)
  }
  return text
}
