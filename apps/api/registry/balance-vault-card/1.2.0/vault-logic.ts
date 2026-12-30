/** Data models, defaults, and pure scramble/filter helpers for BalanceVaultCard. */

export { DEFAULT_VAULT_ACCOUNTS } from './vault-accounts'
export { DEFAULT_VAULT_ACCOUNTS_VI } from './vault-accounts-vi'
export type { SpendingSlice, VaultAccount, VaultTransaction } from './vault-types'

import type { VaultTransaction } from './vault-types'

const MASK_POOL = '0123456789'

export function maskBalanceString(input: string): string {
  const suffix = input.replace(/^[\d,.\s]+/, '').trim()
  return suffix ? `•••••••• ${suffix}` : '••••••••'
}

export function scrambleBalanceFrame(target: string, progress: number, salt: number): string {
  if (progress >= 1) return target
  const resolvedCount = Math.floor(target.length * Math.max(0, progress))
  return Array.from(target, (ch, idx) => {
    if (idx < resolvedCount || ch === ' ' || ch === ',' || /[A-Za-z]/.test(ch)) return ch
    return MASK_POOL[(salt + idx * 7) % MASK_POOL.length] ?? '•'
  }).join('')
}

export function filterTransactionsByCategory(
  transactions: readonly VaultTransaction[],
  categoryId: string | null,
): readonly VaultTransaction[] {
  if (!categoryId) return transactions
  return transactions.filter((tx) => tx.categoryId === categoryId)
}

export function splitBalanceParts(formatted: string): { amount: string; unit: string | null } {
  const match = formatted.match(/^(.*?)\s+([A-Za-z]+)$/)
  if (!match?.[1] || !match[2]) return { amount: formatted, unit: null }
  return { amount: match[1], unit: match[2] }
}

export function splitSubtitleParts(subtitle: string): { lead: string; detail: string | null } {
  const parts = subtitle
    .split(/\s*(?:\/|\u00b7)\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
  const lead = parts[0] ?? subtitle
  const detail = parts.length > 1 ? parts.slice(1).join(' / ') : null
  return { lead, detail }
}
