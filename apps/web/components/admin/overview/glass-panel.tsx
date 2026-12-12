/* The frosted card every overview block sits on. `data-reveal` lets the
   overview stagger the cards in on first load. */
export function GlassPanel({
  className = '',
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { className?: string }) {
  return (
    <section
      data-reveal
      {...rest}
      className={`relative overflow-hidden rounded-[24px] border border-border/60 bg-card/60 p-5 shadow-[0_24px_60px_-40px_var(--color-stage)] backdrop-blur-xl backdrop-saturate-150 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary-light/70 to-transparent"
      />
      {children}
    </section>
  )
}

/** A number that counts up from zero the first time it shows. React keeps
 * owning the text node; the tween only rewrites its value. */
export function CountNumber({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span data-count={value} className={`tabular-nums ${className}`}>
      {value}
    </span>
  )
}
