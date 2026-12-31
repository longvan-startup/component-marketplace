'use client'

/**
 * Balance Vault Card — Swiss private-bank ledger sheet with scramble privacy
 * masking, flat category spending allocation, and live row filtering.
 */
import './balance-vault-card.css'
import './balance-vault-header.css'
import './balance-vault-allocation.css'
import './balance-vault-ledger.css'
import { useEffect, useMemo, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { VaultHeader } from './vault-header'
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
  theme = 'light',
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
      data-theme={theme}
      className={bare ? 'bvc-sheet bvc-sheet--bare' : 'bvc-sheet'}
    >
      <div className="bvc-tabs">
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
              className="bvc-tab"
            >
              {tabLabelFor(acc)}
            </button>
          )
        })}
      </div>

      <VaultHeader
        subtitle={current.subtitle}
        renderedBalance={renderedBalance}
        hidden={hidden}
        hideLabel={m.hideBalance}
        showLabel={m.showBalance}
        onToggleHidden={() => setHidden((prev) => !prev)}
      />

      <VaultSpendingBar
        slices={current.slices}
        transactions={filteredTx}
        totalCount={current.transactions.length}
        activeCategory={activeCategory}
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
