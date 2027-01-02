'use client'

import type { AdminAuditEntryDto } from '@marketplace/shared'
import { Button } from '@marketplace/web-kit/ui/button'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useCallback, useEffect, useState } from 'react'
import type { AuditPage } from '../../features/admin/access-source'
import { useMessages } from '../../i18n/client'
import { CatalogPagination } from '../catalog/catalog-pagination'
import { StudioSurface } from '../studio-surface'
import { useAccess, useRoleLabel } from './use-access'

const PAGE_SIZE = 20

/* Who changed whose role or plan, newest first. */
export function AuditLog() {
  const t = useMessages().access
  const roleLabel = useRoleLabel()
  const { source } = useAccess()
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AuditPage | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    setData(null)
    try {
      setData(await source.auditLog(page, PAGE_SIZE))
    } catch {
      setFailed(true)
    }
  }, [page, source])

  useEffect(() => {
    void load()
  }, [load])

  const describe = (entry: AdminAuditEntryDto) => {
    const actor = entry.actor?.name ?? t.system
    const target = entry.target?.name ?? t.deletedUser
    if (entry.action === 'role_changed') {
      return t.logRole(actor, target, roleLabel(entry.from ?? ''), roleLabel(entry.to ?? ''))
    }
    if (entry.action === 'pro_granted') {
      return t.logGrant(actor, target, (entry.to ?? '').slice(0, 10))
    }
    return t.logRevoke(actor, target)
  }

  return (
    <>
      <StudioSurface>
        {failed ? (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <p className="text-sm text-muted-foreground">{t.logFailed}</p>
            <Button variant="secondary" onClick={() => void load()} className="min-h-9 rounded-md!">
              {t.retry}
            </Button>
          </div>
        ) : data === null ? (
          <div aria-busy="true" className="p-4">
            <Skeleton className="h-14 w-full rounded-md" />
          </div>
        ) : data.items.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">{t.logEmpty}</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.items.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-1 px-5 py-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="text-sm text-foreground">{describe(entry)}</span>
                  <time
                    dateTime={entry.createdAt}
                    className="text-xs tabular-nums text-muted-foreground"
                  >
                    {new Date(entry.createdAt).toLocaleString(t.dateLocale)}
                  </time>
                </div>
                <span className="text-xs text-muted-foreground">{entry.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </StudioSurface>
      <CatalogPagination
        page={page}
        pages={Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))}
        onPage={setPage}
      />
    </>
  )
}
