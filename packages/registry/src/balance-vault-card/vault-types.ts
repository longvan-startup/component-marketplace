/** Shared data types for BalanceVaultCard accounts, allocations, and ledger rows. */

export interface SpendingSlice {
  id: string
  label: string
  percent: number
  color: string
}

export interface VaultTransaction {
  id: string
  categoryId: string
  merchant: string
  timestamp: string
  amountFormatted: string
  positive?: boolean
}

export interface VaultAccount {
  id: string
  label: string
  subtitle: string
  balanceFormatted: string
  slices: readonly SpendingSlice[]
  transactions: readonly VaultTransaction[]
}
