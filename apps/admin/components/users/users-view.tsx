'use client'

import type { AdminUserListItem, AdminUsersListResponse, UserRole } from '@marketplace/shared'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { Button } from '@marketplace/web-kit/ui/button'
import { IconChevronLeft, IconChevronRight, IconSearch } from '@marketplace/web-kit/ui/icons'
import { INPUT_CLASSES } from '@marketplace/web-kit/ui/input'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { PageHeader } from '../page-header'
import { Segmented } from '../segmented'
import { StudioSurface } from '../studio-surface'
import { ManageDialog } from './manage-dialog'
import { useAccess } from './use-access'
import { UsersTable } from './users-table'

const PAGE_SIZE = 10
type RoleFilter = 'all' | UserRole
type PlanFilter = 'all' | 'free' | 'pro'

/* Admin users directory: debounced email/name search, role & plan filters,
   server-backed pagination, and loading/error/empty states. */
export function UsersView({ tabs }: { tabs?: React.ReactNode }) {
  const t = useMessages().users
  const { status, source } = useAdminData()
  const { may } = useAccess()
  const [managed, setManaged] = useState<AdminUserListItem | null>(null)
  const canManage = may('users.setRole') || may('membership.grant')
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('all')
  const [plan, setPlan] = useState<PlanFilter>('all')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AdminUsersListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const scopeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 220)
    return () => window.clearTimeout(timer)
  }, [query])

  const load = useCallback(async () => {
    if (status !== 'ready') return
    setLoading(true)
    setFailed(false)
    try {
      const result = await source.listUsers({
        q: debouncedQuery || undefined,
        role: role === 'all' ? undefined : role,
        plan: plan === 'all' ? undefined : plan,
        page,
        pageSize: PAGE_SIZE,
      })
      setData(result)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [debouncedQuery, page, plan, role, source, status])

  useEffect(() => {
    void load()
  }, [load])

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 10,
      opacity: 0,
      duration: 0.34,
      stagger: 0.04,
      ease: 'power3.out',
      clearProps: 'transform',
    })
    return undefined
  })

  const total = data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const current = Math.min(page, pages)

  return (
    <div ref={scopeRef} className="flex flex-col gap-3">
      <PageHeader title={t.title} intro={t.intro}>
        {data ? (
          <span className="w-fit rounded-full border border-border bg-card px-3 py-1 font-mono text-xs tabular-nums text-muted-foreground">
            {t.totalUsers(data.total)}
          </span>
        ) : null}
      </PageHeader>
      {tabs}

      <div data-reveal className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 basis-full sm:max-w-72 sm:flex-1 sm:basis-auto">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            aria-label={t.searchLabel}
            placeholder={t.searchLabel}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            className={`${INPUT_CLASSES} h-10 rounded-md! pl-9 text-sm`}
          />
        </div>
        <Segmented
          label={t.roleFilterLabel}
          size="sm"
          value={role}
          onChange={(next) => {
            setRole(next)
            setPage(1)
          }}
          options={[
            { value: 'all', label: t.filterAll },
            { value: 'super_admin', label: t.roleSuperAdmin },
            { value: 'admin', label: t.roleAdmin },
            { value: 'seller', label: t.roleSeller },
            { value: 'user', label: t.roleUser },
          ]}
        />
        <Segmented
          label={t.planFilterLabel}
          size="sm"
          value={plan}
          onChange={(next) => {
            setPlan(next)
            setPage(1)
          }}
          options={[
            { value: 'all', label: t.filterAll },
            { value: 'free', label: t.planFree },
            { value: 'pro', label: t.planPro },
          ]}
        />
      </div>

      <StudioSurface>
        {status !== 'ready' || loading ? (
          <div aria-busy="true" className="flex flex-col gap-2 p-4">
            {['a', 'b', 'c', 'd', 'e'].map((key) => (
              <Skeleton key={key} className="h-14 w-full rounded-md" />
            ))}
          </div>
        ) : failed ? (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
            <Button variant="secondary" onClick={() => void load()} className="min-h-9 rounded-md!">
              {t.retry}
            </Button>
          </div>
        ) : (
          <UsersTable rows={data?.items ?? []} onManage={canManage ? setManaged : undefined} />
        )}
      </StudioSurface>
      {managed ? (
        <ManageDialog user={managed} onClose={() => setManaged(null)} onSaved={() => void load()} />
      ) : null}

      {pages > 1 ? (
        <nav
          data-reveal
          aria-label={t.pageOf(current, pages)}
          className="flex items-center justify-end gap-2"
        >
          <button
            type="button"
            aria-label={t.prev}
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconChevronLeft className="size-4" />
          </button>
          <span className="min-w-24 text-center font-mono text-xs text-muted-foreground tabular-nums">
            {t.pageOf(current, pages)}
          </span>
          <button
            type="button"
            aria-label={t.next}
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconChevronRight className="size-4" />
          </button>
        </nav>
      ) : null}
    </div>
  )
}
