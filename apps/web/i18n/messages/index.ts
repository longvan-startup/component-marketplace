/**
 * Every piece of UI text, by area. Each area file holds the Vietnamese messages
 * and an English object typed from them, so a missing or extra key fails the
 * typecheck. Add new text here, never in a component.
 */
import type { Locale } from '../config'
import { account } from './account'
import { admin } from './admin'
import { auth } from './auth'
import { authForms } from './auth-forms'
import { catalog } from './catalog'
import { common } from './common'
import { community } from './community'
import { communityChat } from './community/chat'
import { freeCraftRuntime } from './craft/free-runtime'
import { proCraftRuntime } from './craft/pro-runtime'
import { craftRuntime } from './craft/runtime'
import { wave1FreeRuntime } from './craft/wave1-free-runtime'
import { wave1HardwareRuntime } from './craft/wave1-hardware-runtime'
import { wave1ProRuntime } from './craft/wave1-pro-runtime'
import { wave2Runtime } from './craft/wave2-runtime'
import { demo } from './demo'
import { demoGuides } from './demo-guides'
import { faq } from './docs/faq'
import { guides } from './docs/guides'
import { legal } from './docs/legal'
import { home } from './home'
import { layout } from './layout'
import { pricing } from './pricing'
import { tokens } from './tokens'

export function messagesFor(locale: Locale) {
  return {
    account: account[locale],
    admin: admin[locale],
    auth: auth[locale],
    authForms: authForms[locale],
    catalog: catalog[locale],
    common: common[locale],
    community: community[locale],
    communityChat: communityChat[locale],
    craft: {
      ...craftRuntime[locale],
      ...proCraftRuntime[locale],
      ...freeCraftRuntime[locale],
      ...wave1ProRuntime[locale],
      ...wave1FreeRuntime[locale],
      ...wave1HardwareRuntime[locale],
      ...wave2Runtime[locale],
    },
    demo: demo[locale],
    demoGuides: demoGuides[locale],
    faq: faq[locale],
    guides: guides[locale],
    home: home[locale],
    layout: layout[locale],
    legal: legal[locale],
    pricing: pricing[locale],
    tokens: tokens[locale],
  }
}

export type Messages = ReturnType<typeof messagesFor>
