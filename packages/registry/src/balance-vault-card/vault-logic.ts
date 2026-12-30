/** Data models, defaults, and pure scramble/filter helpers for BalanceVaultCard. */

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

export const DEFAULT_VAULT_ACCOUNTS: readonly VaultAccount[] = [
  {
    id: 'checking',
    label: 'Checking',
    subtitle: 'ACCT ···· 8842 · Active',
    balanceFormatted: '42,850,000 VND',
    slices: [
      { id: 'food', label: 'Dining', percent: 38, color: '#7c3aed' },
      { id: 'shop', label: 'Shopping', percent: 28, color: '#0ea5e9' },
      { id: 'move', label: 'Transit', percent: 18, color: '#10b981' },
      { id: 'bill', label: 'Bills', percent: 16, color: '#f59e0b' },
    ],
    transactions: [
      {
        id: 't1',
        categoryId: 'food',
        merchant: 'Highlands Coffee',
        timestamp: 'Today · 09:15',
        amountFormatted: '-65,000 VND',
      },
      {
        id: 't2',
        categoryId: 'shop',
        merchant: 'Apple Store VN',
        timestamp: 'Yesterday · 18:40',
        amountFormatted: '-1,290,000 VND',
      },
      {
        id: 't3',
        categoryId: 'move',
        merchant: 'GrabCar District 1',
        timestamp: 'Dec 26 · 20:10',
        amountFormatted: '-118,000 VND',
      },
      {
        id: 't4',
        categoryId: 'bill',
        merchant: 'EVN Power',
        timestamp: 'Dec 25 · 08:00',
        amountFormatted: '-640,000 VND',
      },
    ],
  },
  {
    id: 'savings',
    label: 'Savings',
    subtitle: 'Online Vault · 5.8% APY',
    balanceFormatted: '125,000,000 VND',
    slices: [
      { id: 'reserve', label: 'Emergency', percent: 62, color: '#10b981' },
      { id: 'travel', label: 'Japan Trip', percent: 38, color: '#8b5cf6' },
    ],
    transactions: [
      {
        id: 't5',
        categoryId: 'reserve',
        merchant: 'Monthly Auto-Save',
        timestamp: 'Dec 20 · 09:00',
        amountFormatted: '+10,000,000 VND',
        positive: true,
      },
      {
        id: 't6',
        categoryId: 'travel',
        merchant: 'Monthly Interest',
        timestamp: 'Dec 01 · 00:01',
        amountFormatted: '+580,000 VND',
        positive: true,
      },
    ],
  },
  {
    id: 'credit',
    label: 'Credit',
    subtitle: 'Visa Signature ···· 3019',
    balanceFormatted: '6,420,000 VND',
    slices: [
      { id: 'shop', label: 'Retail', percent: 56, color: '#f43f5e' },
      { id: 'food', label: 'Dining', percent: 44, color: '#f59e0b' },
    ],
    transactions: [
      {
        id: 't7',
        categoryId: 'shop',
        merchant: 'Uniqlo Saigon',
        timestamp: 'Dec 27 · 19:22',
        amountFormatted: '-2,450,000 VND',
      },
      {
        id: 't8',
        categoryId: 'food',
        merchant: 'Pizza 4P',
        timestamp: 'Dec 24 · 20:30',
        amountFormatted: '-980,000 VND',
      },
    ],
  },
]

export const DEFAULT_VAULT_ACCOUNTS_VI: readonly VaultAccount[] = [
  {
    id: 'checking',
    label: 'Thanh toán',
    subtitle: 'STK ···· 8842 · Đang hoạt động',
    balanceFormatted: '42,850,000 VND',
    slices: [
      { id: 'food', label: 'Ăn uống', percent: 38, color: '#7c3aed' },
      { id: 'shop', label: 'Mua sắm', percent: 28, color: '#0ea5e9' },
      { id: 'move', label: 'Di chuyển', percent: 18, color: '#10b981' },
      { id: 'bill', label: 'Hóa đơn', percent: 16, color: '#f59e0b' },
    ],
    transactions: [
      {
        id: 't1',
        categoryId: 'food',
        merchant: 'Highlands Coffee',
        timestamp: 'Hôm nay · 09:15',
        amountFormatted: '-65,000 VND',
      },
      {
        id: 't2',
        categoryId: 'shop',
        merchant: 'Apple Store VN',
        timestamp: 'Hôm qua · 18:40',
        amountFormatted: '-1,290,000 VND',
      },
      {
        id: 't3',
        categoryId: 'move',
        merchant: 'GrabCar Quận 1',
        timestamp: '26 Th12 · 20:10',
        amountFormatted: '-118,000 VND',
      },
      {
        id: 't4',
        categoryId: 'bill',
        merchant: 'Điện lực EVN',
        timestamp: '25 Th12 · 08:00',
        amountFormatted: '-640,000 VND',
      },
    ],
  },
  {
    id: 'savings',
    label: 'Tiết kiệm',
    subtitle: 'Tích lũy trực tuyến · 5.8%/năm',
    balanceFormatted: '125,000,000 VND',
    slices: [
      { id: 'reserve', label: 'Quỹ dự phòng', percent: 62, color: '#10b981' },
      { id: 'travel', label: 'Du lịch Nhật', percent: 38, color: '#8b5cf6' },
    ],
    transactions: [
      {
        id: 't5',
        categoryId: 'reserve',
        merchant: 'Trích tiết kiệm tự động',
        timestamp: '20 Th12 · 09:00',
        amountFormatted: '+10,000,000 VND',
        positive: true,
      },
      {
        id: 't6',
        categoryId: 'travel',
        merchant: 'Trả lãi định kỳ tháng',
        timestamp: '01 Th12 · 00:01',
        amountFormatted: '+580,000 VND',
        positive: true,
      },
    ],
  },
  {
    id: 'credit',
    label: 'Tín dụng',
    subtitle: 'Thẻ Visa ···· 3019',
    balanceFormatted: '6,420,000 VND',
    slices: [
      { id: 'shop', label: 'Mua sắm', percent: 56, color: '#f43f5e' },
      { id: 'food', label: 'Ăn uống', percent: 44, color: '#f59e0b' },
    ],
    transactions: [
      {
        id: 't7',
        categoryId: 'shop',
        merchant: 'Uniqlo Sài Gòn',
        timestamp: '27 Th12 · 19:22',
        amountFormatted: '-2,450,000 VND',
      },
      {
        id: 't8',
        categoryId: 'food',
        merchant: 'Pizza 4P',
        timestamp: '24 Th12 · 20:30',
        amountFormatted: '-980,000 VND',
      },
    ],
  },
]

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
