import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add balance-vault-card` rồi import `<BalanceVaultCard />`.',
  usage: `'use client'

import { BalanceVaultCard } from '@/components/luva/balance-vault-card/balance-vault-card'

export function AccountOverview() {
  return (
    <BalanceVaultCard
      scrambleMs={280}
      onSelectAccount={(id) => console.log('Account:', id)}
      onSelectCategory={(cat) => console.log('Category:', cat)}
    />
  )
}`,
  props: [
    {
      name: 'accounts',
      type: 'readonly VaultAccount[]',
      defaultValue: '3 tài khoản mẫu',
      description: 'Danh sách tài khoản gồm số dư, phân khúc chi tiêu và danh sách giao dịch.',
    },
    {
      name: 'scrambleMs',
      type: 'number',
      defaultValue: '280',
      description: 'Thời lượng hiệu ứng giải mã khi ẩn/hiện số dư hoặc đổi tài khoản.',
    },
    {
      name: 'onSelectCategory',
      type: '(categoryId: string | null) => void',
      description: 'Callback khi người dùng lọc theo danh mục chi tiêu.',
    },
  ],
  behavior: [
    'Chuyển giữa tài khoản Thanh toán, Tiết kiệm và Tín dụng với hiệu ứng giải mã số mượt.',
    'Bấm Ẩn/Hiện số dư để che toàn bộ chữ số nhạy cảm nhưng vẫn giữ nguyên đơn vị tiền.',
    'Bấm từng phân khúc trên thanh chi tiêu hoặc chip chú thích để lọc danh sách giao dịch.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add balance-vault-card` and import `<BalanceVaultCard />`.',
  usage: `'use client'

import { BalanceVaultCard } from '@/components/luva/balance-vault-card/balance-vault-card'

export function AccountOverview() {
  return (
    <BalanceVaultCard
      scrambleMs={280}
      onSelectAccount={(id) => console.log('Account:', id)}
      onSelectCategory={(cat) => console.log('Category:', cat)}
    />
  )
}`,
  props: [
    {
      name: 'accounts',
      type: 'readonly VaultAccount[]',
      defaultValue: '3 sample accounts',
      description:
        'Array of accounts containing balance, spending slices, and recent transactions.',
    },
    {
      name: 'scrambleMs',
      type: 'number',
      defaultValue: '280',
      description: 'Duration in milliseconds for the digit scramble transition.',
    },
    {
      name: 'onSelectCategory',
      type: '(categoryId: string | null) => void',
      description: 'Callback fired when a user filters transactions by spending category.',
    },
  ],
  behavior: [
    'Switch between Checking, Savings, and Credit accounts with smooth frame-loop number decoding.',
    'Toggle privacy masking to hide sensitive balance digits while preserving currency formatting.',
    'Click any segment on the spending bar or legend chips to filter recent transactions live.',
  ],
  license: 'MIT',
}

export const balanceVaultCardGuide = { vi, en }
