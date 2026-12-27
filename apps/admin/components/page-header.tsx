/** Title block shared by the admin pages: large light title, one line of
 * context, and the page's main action on the right. */
export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string
  intro: string
  children?: React.ReactNode
}) {
  return (
    <header data-reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-normal tracking-tight text-foreground">{title}</h1>
        <p className="min-h-5 text-sm text-muted-foreground">{intro}</p>
      </div>
      {children}
    </header>
  )
}

/** The ink pill used for a page's main action. */
export const INK_BUTTON =
  'inline-flex min-h-10 w-fit items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-4 text-[13px] font-medium text-background shadow-admin outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

/** The quiet pill for secondary actions. */
export const QUIET_BUTTON =
  'inline-flex min-h-9 w-fit items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'
