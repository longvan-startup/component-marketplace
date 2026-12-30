import type { VaultAccount } from './vault-types'

/** Default English sample accounts for BalanceVaultCard. */
export const DEFAULT_VAULT_ACCOUNTS: readonly VaultAccount[] = [
  {
    id: 'checking',
    label: 'Checking',
    subtitle: 'Account •••• 8842 / Active',
    balanceFormatted: '42,850,000 VND',
    slices: [
      { id: 'food', label: 'Dining', percent: 38, color: '#0f766e' },
      { id: 'shop', label: 'Shopping', percent: 28, color: '#2563eb' },
      { id: 'move', label: 'Transit', percent: 18, color: '#d97706' },
      { id: 'bill', label: 'Bills', percent: 16, color: '#c2410c' },
    ],
    transactions: [
      {
        id: 't1',
        categoryId: 'food',
        merchant: 'Highlands Coffee',
        timestamp: 'Today, 09:15',
        amountFormatted: '-65,000 VND',
      },
      {
        id: 't2',
        categoryId: 'shop',
        merchant: 'Apple Store VN',
        timestamp: 'Yesterday, 18:40',
        amountFormatted: '-1,290,000 VND',
      },
      {
        id: 't3',
        categoryId: 'move',
        merchant: 'GrabCar District 1',
        timestamp: 'Dec 26, 20:10',
        amountFormatted: '-118,000 VND',
      },
      {
        id: 't4',
        categoryId: 'bill',
        merchant: 'EVN Power',
        timestamp: 'Dec 25, 08:00',
        amountFormatted: '-640,000 VND',
      },
    ],
  },
  {
    id: 'savings',
    label: 'Savings',
    subtitle: 'Online Vault / 5.8% APY',
    balanceFormatted: '125,000,000 VND',
    slices: [
      { id: 'reserve', label: 'Emergency', percent: 62, color: '#0f766e' },
      { id: 'travel', label: 'Japan Trip', percent: 38, color: '#2563eb' },
    ],
    transactions: [
      {
        id: 't5',
        categoryId: 'reserve',
        merchant: 'Monthly Auto-Save',
        timestamp: 'Dec 20, 09:00',
        amountFormatted: '+10,000,000 VND',
        positive: true,
      },
      {
        id: 't6',
        categoryId: 'travel',
        merchant: 'Monthly Interest',
        timestamp: 'Dec 01, 00:01',
        amountFormatted: '+580,000 VND',
        positive: true,
      },
    ],
  },
  {
    id: 'credit',
    label: 'Credit',
    subtitle: 'Visa Signature •••• 3019',
    balanceFormatted: '6,420,000 VND',
    slices: [
      { id: 'shop', label: 'Retail', percent: 56, color: '#c2410c' },
      { id: 'food', label: 'Dining', percent: 44, color: '#d97706' },
    ],
    transactions: [
      {
        id: 't7',
        categoryId: 'shop',
        merchant: 'Uniqlo Saigon',
        timestamp: 'Dec 27, 19:22',
        amountFormatted: '-2,450,000 VND',
      },
      {
        id: 't8',
        categoryId: 'food',
        merchant: 'Pizza 4P',
        timestamp: 'Dec 24, 20:30',
        amountFormatted: '-980,000 VND',
      },
    ],
  },
]
