import type { AdminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { IconCube, IconLock, IconPencil, IconSpark } from '../admin-icons'
import { CountNumber, GlassPanel } from './glass-panel'

/* The four headline numbers. Each card has its own soft glow so the row reads
   at a glance without four loud colours. */
export function StatCards({ stats }: { stats: AdminStats }) {
  const t = useMessages().admin.overview
  const percent = (part: number) => (stats.total ? Math.round((part / stats.total) * 100) : 0)
  const cards = [
    {
      key: 'total',
      label: t.statTotal,
      value: stats.total,
      hint: null,
      Icon: IconCube,
      glow: 'bg-primary/25',
    },
    {
      key: 'published',
      label: t.statPublished,
      value: stats.published,
      hint: t.shareOfTotal(percent(stats.published)),
      Icon: IconSpark,
      glow: 'bg-primary-light/30',
    },
    {
      key: 'drafts',
      label: t.statDrafts,
      value: stats.drafts,
      hint: t.shareOfTotal(percent(stats.drafts)),
      Icon: IconPencil,
      glow: 'bg-muted-foreground/20',
    },
    {
      key: 'pro',
      label: t.statPro,
      value: stats.pro,
      hint: t.shareOfTotal(percent(stats.pro)),
      Icon: IconLock,
      glow: 'bg-accent/30',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map(({ key, label, value, hint, Icon, glow }) => (
        <GlassPanel key={key} className="group flex min-h-36 flex-col justify-between gap-4">
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-8 -top-10 size-32 rounded-full blur-2xl transition-transform duration-700 group-hover:scale-125 ${glow}`}
          />
          <div className="relative flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">{label}</p>
            <span className="grid size-9 place-items-center rounded-full border border-border/60 bg-card/70 text-foreground">
              <Icon className="size-4" />
            </span>
          </div>
          <div className="relative flex flex-col gap-1">
            <CountNumber
              value={value}
              className="text-4xl font-semibold tracking-tight text-foreground"
            />
            <p className="text-xs text-muted-foreground">{hint ?? ' '}</p>
          </div>
        </GlassPanel>
      ))}
    </div>
  )
}
