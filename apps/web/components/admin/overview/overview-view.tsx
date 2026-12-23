'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { adminStats, adminStatsFromApi } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { useNavSession } from '../../layout/nav/nav-session'
import { Button } from '../../ui/button'
import { Skeleton } from '../../ui/skeleton'
import { useAdminData } from '../admin-data'
import { IconPlus, IconUsers } from '../admin-icons'
import { StudioSurface } from '../studio-surface'
import { DraftsList } from './drafts-list'
import { CategoryBars } from './library-charts'
import { StatCards } from './stat-cards'
import { StudioShowcase } from './studio-showcase'
import { VernierDial } from './vernier-dial'

/* The admin command overview: studio masthead, split-flap KPI modules,
   interactive Vernier optical dial, caliper category bench, user telemetry
   strip, live component stage gallery, and actionable draft queue. */
export function OverviewView() {
  const { status } = useAdminData()
  if (status !== 'ready') return <OverviewSkeleton />
  return <OverviewReady />
}

function OverviewReady() {
  const m = useMessages()
  const t = m.admin.overview
  const { items, apiStats, openEditor } = useAdminData()
  const { user } = useNavSession()
  const stats = useMemo(
    () => (apiStats ? adminStatsFromApi(apiStats, items) : adminStats(items)),
    [apiStats, items],
  )
  const scopeRef = useRef<HTMLDivElement>(null)
  // The hour is only known on the client, so the greeting waits for mount.
  const [hour, setHour] = useState<number | null>(null)
  useEffect(() => setHour(new Date().getHours()), [])
  const greeting =
    hour === null
      ? '\u00a0'
      : hour < 12
        ? t.greetMorning
        : hour < 18
          ? t.greetAfternoon
          : t.greetEvening
  const firstName = user?.name?.trim().split(/\s+/).at(-1)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 12,
      opacity: 0,
      duration: 0.38,
      stagger: 0.04,
      ease: 'power3.out',
      clearProps: 'transform',
    })
    gsap.from(qa('[data-bar]'), {
      scaleX: 0,
      duration: 0.55,
      stagger: 0.04,
      delay: 0.1,
      ease: 'power3.out',
      clearProps: 'transform',
    })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-6">
      <header
        data-reveal
        className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {greeting}
            {hour !== null && firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="text-sm text-muted-foreground">{t.intro}</p>
        </div>
        <Button onClick={() => openEditor(null)} className="h-10 w-fit gap-2 rounded-md! px-4">
          <IconPlus className="size-4" />
          <span>{m.admin.catalog.create}</span>
        </Button>
      </header>
      <StatCards stats={stats} />
      <StudioSurface
        data-reveal
        className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-muted text-foreground">
            <IconUsers className="size-4" />
          </span>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {t.usersTitle}
            </span>
            <span className="text-sm text-foreground tabular-nums">
              <strong className="font-semibold">{stats.users.total}</strong>{' '}
              <span className="text-muted-foreground">{t.usersTotal}</span>
            </span>
            <span className="text-sm text-foreground tabular-nums">
              <strong className="font-semibold text-primary">{stats.users.proMembers}</strong>{' '}
              <span className="text-muted-foreground">{t.usersPro}</span>
            </span>
          </div>
        </div>
        <Link
          href="/admin/users"
          className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.manageUsers}
        </Link>
      </StudioSurface>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <VernierDial stats={stats} />
        <CategoryBars stats={stats} />
      </div>
      <StudioShowcase items={items} />
      <DraftsList items={items} />
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <div className="flex items-end justify-between border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-64 rounded-md" />
          <Skeleton className="h-4 w-52 rounded-md" />
        </div>
        <Skeleton className="hidden h-10 w-36 rounded-md sm:block" />
      </div>
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((key) => (
          <Skeleton key={key} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  )
}
