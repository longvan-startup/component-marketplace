import type { ReactNode } from 'react'

/* The head of an account card: an icon tile, the title (labelled by `id` for the
   section around it) and a short note. */
export function SectionHeading({
  id,
  icon,
  title,
  note,
}: {
  id: string
  icon: ReactNode
  title: string
  note?: string
}) {
  return (
    <header className="flex items-start gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/25">
        {icon}
      </span>
      <div className="min-w-0">
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {note ? <p className="mt-1 text-sm text-muted-foreground">{note}</p> : null}
      </div>
    </header>
  )
}
