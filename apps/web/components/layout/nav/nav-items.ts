/**
 * Navigation targets shared by the desktop NavBar and the mobile menu. Only
 * routes that exist, or land in the very next step (login/register — issue
 * #135 scope note), are listed; "Cộng đồng" from Figma waits for its route.
 */
export const NAV_LINKS = [
  { href: '/components', key: 'catalog' },
  { href: '/pricing', key: 'pricing' },
  { href: '/community', key: 'community' },
] as const

export const NAV_ACTIONS = {
  login: { href: '/login', key: 'login' },
  register: { href: '/register', key: 'register' },
} as const

/* Planned sections: shown in the navbar, not followable until their route exists.
   Wording for every `key` is in i18n/messages/layout.ts. */
export const NAV_SOON: readonly { key: 'community' }[] = []
