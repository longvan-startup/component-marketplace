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

export function vaultTheme(light: boolean) {
  return light
    ? {
        shell: 'border-zinc-300/90 bg-white text-zinc-900 shadow-[0_16px_38px_rgba(15,23,42,0.08)]',
        card: 'border-zinc-200 bg-zinc-50',
        divider: 'border-zinc-200',
        tabActive: 'text-zinc-950',
        tabIdle: 'text-zinc-500 hover:text-zinc-800',
        line: 'bg-zinc-900',
        metaOk: 'text-emerald-700',
        metaIdle: 'text-zinc-500',
        glint: 'via-black/5',
        code: 'text-zinc-900',
        prefix: 'text-zinc-500',
        copyOk: 'border-emerald-600/40 bg-emerald-50 text-emerald-700',
        copyIdle: 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100',
        footer: 'border-zinc-200 bg-zinc-100/80',
        token: 'text-zinc-800',
        hold: 'border-zinc-300 bg-white text-zinc-800',
        fill: 'bg-zinc-900/10',
      }
    : {
        shell: 'border-white/10 bg-[#111113] text-[#ececef] shadow-[0_16px_40px_rgba(0,0,0,0.45)]',
        card: 'border-white/10 bg-[#17171a]',
        divider: 'border-white/8',
        tabActive: 'text-white',
        tabIdle: 'text-[#7c7c86] hover:text-[#d4d4dc]',
        line: 'bg-white',
        metaOk: 'text-emerald-400',
        metaIdle: 'text-[#7c7c86]',
        glint: 'via-white/8',
        code: 'text-[#f4f4f6]',
        prefix: 'text-[#8c8c98]',
        copyOk: 'border-emerald-400/50 bg-[#202024] text-emerald-400',
        copyIdle:
          'border-white/15 bg-[#202024] text-[#f4f4f6] hover:border-white/25 hover:bg-[#2a2a30]',
        footer: 'border-white/8 bg-[#131316]',
        token: 'text-[#e4e4e7]',
        hold: 'border-white/15 text-[#d4d4dc]',
        fill: 'bg-white/15',
      }
}
