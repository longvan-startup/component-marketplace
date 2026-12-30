'use client'

/**
 * Balance Vault Card — Multi-account digital banking overview with scramble
 * privacy masking, interactive spending breakdown, and live category filtering.
 */
import { useEffect, useMemo, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { type BalanceVaultLabels, DEFAULT_VAULT_LABELS } from './vault-labels'
import {
  DEFAULT_VAULT_ACCOUNTS,
  DEFAULT_VAULT_ACCOUNTS_VI,
  filterTransactionsByCategory,
  maskBalanceString,
  scrambleBalanceFrame,
  type VaultAccount,
} from './vault-logic'
import { VaultSpendingBar } from './vault-spending-bar'

export type { SpendingSlice, VaultAccount, VaultTransaction } from './vault-logic'

export function BalanceVaultCard({
  accounts,
  defaultHidden = false,
  scrambleMs = 280,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onSelectAccount,
  onSelectCategory,
}: {
  accounts?: readonly VaultAccount[]
  defaultHidden?: boolean
  scrambleMs?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<BalanceVaultLabels>
  onSelectAccount?: (accountId: string) => void
  onSelectCategory?: (categoryId: string | null) => void
}) {
  const m: BalanceVaultLabels = { ...DEFAULT_VAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const isVi = m.tabChecking !== DEFAULT_VAULT_LABELS.tabChecking
  const list =
    accounts && accounts.length > 0
      ? accounts
      : isVi
        ? DEFAULT_VAULT_ACCOUNTS_VI
        : DEFAULT_VAULT_ACCOUNTS

  const [accountIndex, setAccountIndex] = useState(0)
  const [hidden, setHidden] = useState(defaultHidden)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const current = list[accountIndex] ?? list[0]
  const balanceSource = current?.balanceFormatted ?? ''

  const targetDisplay = hidden ? maskBalanceString(balanceSource) : balanceSource
  const [renderedBalance, setRenderedBalance] = useState(targetDisplay)

  useEffect(() => {
    setHidden(defaultHidden)
  }, [defaultHidden])

  useEffect(() => {
    if (!autoplayTick) return
    setAccountIndex((prev) => (prev + 1) % list.length)
    setActiveCategory(null)
  }, [autoplayTick, list.length])

  useEffect(() => {
    if (prefersReducedMotion() || scrambleMs <= 0) {
      setRenderedBalance(targetDisplay)
      return
    }
    let elapsed = 0
    let salt = 1
    const durSec = Math.max(0.08, scrambleMs / 1000)
    const loop = createFrameLoop((dt) => {
      elapsed += dt
      salt += 1
      const progress = Math.min(1, elapsed / durSec)
      setRenderedBalance(scrambleBalanceFrame(targetDisplay, progress, salt))
      if (progress >= 1) loop.sleep()
    })
    loop.wake()
    return () => loop.sleep()
  }, [scrambleMs, targetDisplay])

  const filteredTx = useMemo(
    () => filterTransactionsByCategory(current?.transactions ?? [], activeCategory),
    [activeCategory, current],
  )

  if (!current) return null

  const tabLabelFor = (acc: VaultAccount) => {
    if (acc.id === 'checking') return m.tabChecking
    if (acc.id === 'savings') return m.tabSavings
    if (acc.id === 'credit') return m.tabCredit
    return acc.label
  }

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? `flex w-full select-none flex-col gap-4 rounded-2xl border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-zinc-200 bg-white text-[#18181b]'
                : 'border-zinc-800 bg-[#111218] text-[#f4f4f6]'
            }`
          : `mx-auto flex w-full max-w-[460px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`inline-flex rounded-full border p-0.5 ${
            isLight ? 'border-black/10 bg-[#f4f4f6]' : 'border-white/10 bg-[#181922]'
          }`}
        >
          {list.map((acc, idx) => {
            const active = idx === accountIndex
            return (
              <button
                key={acc.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAccountIndex(idx)
                  setActiveCategory(null)
                  onSelectAccount?.(acc.id)
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  active
                    ? isLight
                      ? 'bg-white text-[#18181b] shadow-xs'
                      : 'bg-[#7c3aed] text-white'
                    : isLight
                      ? 'text-[#52525b] hover:text-[#18181b]'
                      : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                {tabLabelFor(acc)}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          aria-pressed={hidden}
          onClick={() => setHidden((h) => !h)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
            isLight
              ? 'border-black/12 bg-[#f7f7f5] text-[#18181b] hover:bg-[#ededf2]'
              : 'border-white/12 bg-[#181922] text-[#e4e4e7] hover:bg-[#232532]'
          }`}
        >
          <svg
            viewBox="0 0 20 20"
            className="size-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M2.5 10s3-5 7.5-5 7.5 5 7.5 5-3 5-7.5 5-7.5-5-7.5-5Z" />
            <circle cx="10" cy="10" r="2.2" />
          </svg>
          <span>{hidden ? m.showBalance : m.hideBalance}</span>
        </button>
      </div>

      <div className="space-y-0.5">
        <p className={`font-mono text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}>
          {current.subtitle}
        </p>
        <p className="font-mono text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
          {renderedBalance}
        </p>
      </div>

      <VaultSpendingBar
        slices={current.slices}
        transactions={filteredTx}
        activeCategory={activeCategory}
        isLight={isLight}
        allLabel={m.allCategories}
        recentLabel={m.recentActivity}
        emptyLabel={m.emptyTransactions}
        onToggleCategory={(catId) => {
          setActiveCategory(catId)
          onSelectCategory?.(catId)
        }}
      />
    </section>
  )
}
