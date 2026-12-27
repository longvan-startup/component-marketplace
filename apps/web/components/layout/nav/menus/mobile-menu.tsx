'use client'

import { IconButton } from '@marketplace/web-kit/ui/icon-button'
import { IconClose, IconMenu } from '@marketplace/web-kit/ui/icons'
/**
 * Mobile menu — client island (open/close state). Figma has no mobile frame,
 * so this is derived from the desktop NavBar: the same links and account
 * actions, in a panel under the header (MobileMenuPanel). Closes on route
 * change and on Escape.
 */
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { useMessages } from '../../../../i18n/client'
import { MobileMenuPanel } from './mobile-menu-panel'

export function MobileMenu() {
  const panelId = useId()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const m = useMessages().layout

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger — navigating closes the panel.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="lg:hidden">
      <IconButton
        aria-expanded={open}
        aria-controls={panelId}
        label={open ? m.closeMenu : m.openMenu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <IconClose /> : <IconMenu />}
      </IconButton>
      {/* the panel mounts on open, so its entrance plays each time */}
      <div id={panelId}>
        {open ? <MobileMenuPanel pathname={pathname} onClose={() => setOpen(false)} /> : null}
      </div>
    </div>
  )
}
