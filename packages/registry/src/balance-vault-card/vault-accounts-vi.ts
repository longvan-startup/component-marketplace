import type { VaultAccount } from './vault-types'

/** Default Vietnamese sample accounts for BalanceVaultCard. */
export const DEFAULT_VAULT_ACCOUNTS_VI: readonly VaultAccount[] = [
  {
    id: 'checking',
    label: 'Thanh toán',
    subtitle: 'Tài khoản •••• 8842 / Đang hoạt động',
    balanceFormatted: '42,850,000 VND',
    slices: [
      { id: 'food', label: 'Ăn uống', percent: 38, color: '#0f766e' },
      { id: 'shop', label: 'Mua sắm', percent: 28, color: '#2563eb' },
      { id: 'move', label: 'Di chuyển', percent: 18, color: '#d97706' },
      { id: 'bill', label: 'Hóa đơn', percent: 16, color: '#c2410c' },
    ],
    transactions: [
      {
        id: 't1',
        categoryId: 'food',
        merchant: 'Highlands Coffee',
        timestamp: 'Hôm nay, 09:15',
        amountFormatted: '-65,000 VND',
      },
      {
        id: 't2',
        categoryId: 'shop',
        merchant: 'Apple Store VN',
        timestamp: 'Hôm qua, 18:40',
        amountFormatted: '-1,290,000 VND',
      },
      {
        id: 't3',
        categoryId: 'move',
        merchant: 'GrabCar Quận 1',
        timestamp: '26 Th12, 20:10',
        amountFormatted: '-118,000 VND',
      },
      {
        id: 't4',
        categoryId: 'bill',
        merchant: 'Điện lực EVN',
        timestamp: '25 Th12, 08:00',
        amountFormatted: '-640,000 VND',
      },
    ],
  },
  {
    id: 'savings',
    label: 'Tiết kiệm',
    subtitle: 'Tích lũy trực tuyến / 5.8%/năm',
    balanceFormatted: '125,000,000 VND',
    slices: [
      { id: 'reserve', label: 'Quỹ dự phòng', percent: 62, color: '#0f766e' },
      { id: 'travel', label: 'Du lịch Nhật', percent: 38, color: '#2563eb' },
    ],
    transactions: [
      {
        id: 't5',
        categoryId: 'reserve',
        merchant: 'Trích tiết kiệm tự động',
        timestamp: '20 Th12, 09:00',
        amountFormatted: '+10,000,000 VND',
        positive: true,
      },
      {
        id: 't6',
        categoryId: 'travel',
        merchant: 'Trả lãi định kỳ tháng',
        timestamp: '01 Th12, 00:01',
        amountFormatted: '+580,000 VND',
        positive: true,
      },
    ],
  },
  {
    id: 'credit',
    label: 'Tín dụng',
    subtitle: 'Thẻ Visa •••• 3019',
    balanceFormatted: '6,420,000 VND',
    slices: [
      { id: 'shop', label: 'Mua sắm', percent: 56, color: '#c2410c' },
      { id: 'food', label: 'Ăn uống', percent: 44, color: '#d97706' },
    ],
    transactions: [
      {
        id: 't7',
        categoryId: 'shop',
        merchant: 'Uniqlo Sài Gòn',
        timestamp: '27 Th12, 19:22',
        amountFormatted: '-2,450,000 VND',
      },
      {
        id: 't8',
        categoryId: 'food',
        merchant: 'Pizza 4P',
        timestamp: '24 Th12, 20:30',
        amountFormatted: '-980,000 VND',
      },
    ],
  },
]
