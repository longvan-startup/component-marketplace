import type { HTMLAttributes } from 'react'

/** The card every admin block sits on: soft lift, hairline edge, large radius. */
export function StudioSurface({
  className = '',
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & { className?: string }) {
  return (
    <section
      data-reveal
      {...rest}
      className={`relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-admin ${className}`}
    >
      {children}
    </section>
  )
}
