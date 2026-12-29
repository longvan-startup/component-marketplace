/**
 * The HTML and plain text of every email, in the look of the web app. A table
 * layout with inline styles, which is what Gmail and Outlook render. The inline
 * colours are the web's light theme; mail apps in dark mode that support
 * `prefers-color-scheme` get the web's dark theme from the classes in `DARK`.
 */
import {
  type AuthEmailKind,
  BRAND_NAME,
  COPY,
  type EmailCopy,
  type EmailLocale,
  SHARED,
} from './email-copy'
import {
  DOTS_BASE64,
  HERO_RESET_BASE64,
  HERO_VERIFY_BASE64,
  MARK_BASE64,
  TEAM_BASE64,
} from './email-images'

/* Mail clients do not read CSS variables: these are the web tokens as hex values. */
const PAGE = '#fafafa'
const CARD = '#ffffff'
const LINE = '#e4e4e7'
const INK = '#18181b'
const MUTED = '#52525b'
const PRIMARY = '#7c3aed'
const DARK = [
  '.page{background:#0b0b0d!important}',
  '.card{background:#131316!important;border-color:#2a2a31!important}',
  '.line{border-color:#2a2a31!important}',
  '.ink{color:#f4f4f5!important}',
  '.muted{color:#a1a1aa!important}',
  '.violet{color:#a78bfa!important}',
  '.button{background:#a78bfa!important;color:#14082e!important}',
].join('')
const FONT = "font-family:Inter,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"

export type EmailUser = { email: string; name?: string | null }

type Input = {
  copy: EmailCopy
  /** The small line under the button. */
  hint: string
  /** The jpg under the button, in base64. */
  hero: string
  user: EmailUser
  /** Where the button goes; the legal links use its origin. */
  url: string
  locale: EmailLocale
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ESCAPES[character] ?? character)
}

function attachments(hero: string) {
  const file = (content_id: string, extension: string, content: string) => ({
    content_id,
    filename: `${content_id}.${extension}`,
    content,
  })
  return [
    file('luva-mark', 'png', MARK_BASE64),
    file('luva-hero', 'jpg', hero),
    file('luva-team', 'png', TEAM_BASE64),
    file('luva-dots', 'png', DOTS_BASE64),
  ]
}

const image = (cid: string, width: number, alt: string, extra = '') =>
  `<img src="cid:${cid}" width="${width}" alt="${alt}" style="display:block;border:0;width:100%;max-width:${width}px;height:auto;margin:0 auto;${extra}">`

/** Text in one of the web's sizes and colours. */
const text = (size: number, line: number, color: string, extra = '') =>
  `${FONT}font-size:${size}px;line-height:${line}px;color:${color};${extra}`

/** A centred 560px block of the page. */
const block = (inner: string, padding: string) =>
  `<tr><td align="center" style="padding:${padding};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">${inner}</table></td></tr>`

const card = (inner: string, padding: string) =>
  `<tr><td class="card pad" align="center" style="background:${CARD};border:1px solid ${LINE};border-radius:24px;padding:${padding};">${inner}</td></tr>`

/** The logo stays live text, so an app that recolours the email recolours it too. */
const LOGO = `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="32">${image('luva-mark', 32, '')}</td><td class="ink" style="padding-left:8px;${text(20, 28, INK, 'font-weight:600;')}">${BRAND_NAME}</td></tr></table>`

function perkRows(perks: { title: string; body: string }[]): string {
  const cell = (perk: { title: string; body: string }, padding: string) =>
    `<td class="col" width="50%" valign="top" style="padding:${padding};"><div class="line" style="border-top:1px solid ${LINE};padding-top:14px;"><div class="ink" style="${text(16, 24, INK, 'font-weight:600;letter-spacing:-0.4px;')}">${perk.title}</div><div class="muted" style="padding-top:4px;${text(14, 22, MUTED)}">${perk.body}</div></div></td>`
  const rows: string[] = []
  for (let i = 0; i < perks.length; i += 2) {
    const [left, right] = perks
      .slice(i, i + 2)
      .map((perk, n) => cell(perk, n ? '0 0 24px 12px' : '0 12px 24px 0'))
    rows.push(`<tr>${left ?? ''}${right ?? ''}</tr>`)
  }
  return rows.join('')
}

/** Renders one email. Values in `copy` and `hint` are our own wording and are not escaped. */
export function renderEmail({ copy, hint, hero, user, url, locale }: Input) {
  const shared = SHARED[locale]
  const greeting = shared.greeting(user.name?.trim())
  const safeUrl = escapeHtml(url)
  const legal = (anchor: string, label: string) =>
    `<a class="muted" href="${escapeHtml(new URL(`/legal#${anchor}`, url).href)}" style="color:${MUTED};text-decoration:underline;">${label}</a>`

  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(copy.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>:root{color-scheme:light dark}@media (max-width:560px){.col{display:block!important;width:auto!important;padding-left:0!important;padding-right:0!important}.h1{font-size:34px!important;line-height:40px!important}.pad{padding-left:20px!important;padding-right:20px!important}}@media (prefers-color-scheme:dark){${DARK}}</style>
</head>
<body class="page" style="margin:0;padding:0;background:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${copy.intro}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE};">
<tr><td align="center" style="padding:32px 16px 24px;">${LOGO}</td></tr>
${block(
  card(
    `<h1 class="h1 ink" style="margin:0;${text(44, 50, INK, 'font-weight:700;letter-spacing:-1.2px;')}">${copy.heading[0]}<br><span class="violet" style="color:${PRIMARY};">${copy.heading[1]}</span></h1>
<p class="muted" style="margin:16px 0 24px;${text(16, 26, MUTED)}">${escapeHtml(greeting)} ${copy.intro}</p>
<a class="button" href="${safeUrl}" style="display:inline-block;padding:12px 28px;border-radius:9999px;background:${PRIMARY};color:#ffffff;${FONT}font-size:16px;line-height:24px;font-weight:500;text-decoration:none;">${copy.button}</a>
<p class="muted" style="margin:12px 0 28px;${text(12, 18, MUTED)}">${hint}</p>
<a href="${safeUrl}">${image('luva-hero', 466, copy.button, 'border-radius:16px;')}</a>`,
    '40px 32px 32px',
  ),
  '0 16px',
)}
${block(
  `<tr><td class="ink" style="padding-bottom:20px;${text(20, 28, INK, 'font-weight:600;letter-spacing:-0.5px;')}">${copy.perksTitle}</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${perkRows(copy.perks)}</table></td></tr>`,
  '40px 24px 16px',
)}
${block(
  card(
    `${image('luva-team', 110, shared.team)}<div class="ink" style="padding-top:12px;${text(16, 24, INK, 'font-weight:600;')}">${shared.thanks}</div><div class="muted" style="padding-top:4px;${text(14, 22, MUTED)}">${shared.tagline}</div>`,
    '28px 24px',
  ),
  '0 16px 32px',
)}
<tr><td class="line" align="center" style="border-top:1px solid ${LINE};padding:32px 16px 0;">
<div class="muted" style="max-width:520px;${text(13, 21, MUTED)}">${copy.note}<br>${shared.automatic}<br><br>${shared.blurb}<br>${legal('privacy', shared.privacy)} &nbsp;·&nbsp; ${legal('terms', shared.terms)}<br>© ${new Date().getFullYear()} ${BRAND_NAME}</div>
</td></tr>
<tr><td align="center">${image('luva-dots', 700, '')}</td></tr>
</table>
</body>
</html>`

  const plain = [
    `${greeting} ${copy.intro}`,
    '',
    `${copy.button}: ${url}`,
    '',
    `${shared.account}: ${user.email}`,
    hint,
    copy.note,
    '',
    `— ${BRAND_NAME}`,
  ].join('\n')

  return { subject: copy.subject, text: plain, html, attachments: attachments(hero) }
}

type AuthInput = Pick<Input, 'user' | 'url' | 'locale'> & { kind: AuthEmailKind }

export function renderAuthEmail({ kind, ...input }: AuthInput) {
  return renderEmail({
    ...input,
    copy: COPY[input.locale][kind],
    hint: SHARED[input.locale].validity,
    hero: kind === 'verification' ? HERO_VERIFY_BASE64 : HERO_RESET_BASE64,
  })
}
