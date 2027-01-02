'use client'

import { useState } from 'react'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { PageHeader } from '../page-header'
import { Segmented } from '../segmented'
import { AuditLog } from './audit-log'
import { useAccess } from './use-access'
import { UsersView } from './users-view'

type Tab = 'accounts' | 'log'

/* The account list, plus the change log for who may read it. */
export function UsersPage() {
  const m = useMessages()
  const t = m.access
  const { status } = useAdminData()
  const { may } = useAccess()
  const [tab, setTab] = useState<Tab>('accounts')

  const tabs =
    status === 'ready' && may('audit.read') ? (
      <Segmented
        label={t.tabsLabel}
        size="sm"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'accounts', label: t.tabAccounts },
          { value: 'log', label: t.tabLog },
        ]}
      />
    ) : null

  if (tab === 'accounts') return <UsersView tabs={tabs} />
  return (
    <div className="flex flex-col gap-3">
      <PageHeader title={m.users.title} intro={m.users.intro} />
      {tabs}
      <AuditLog />
    </div>
  )
}
