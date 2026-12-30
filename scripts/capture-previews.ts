/**
 * Captures real 2x WebP preview thumbnails for every component directly from
 * its live /[lang]/runtime/[slug] page so catalog cards always match reality.
 *
 * Usage:
 *   bun scripts/capture-previews.ts [baseUrl]   # default http://localhost:3005
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { GENERATED_REGISTRY_SLUGS } from '../apps/web/features/craft/generated/registry-index'

const BASE = process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? 'http://localhost:3000'
const ONLY_ARG = process.argv.find((arg) => arg.startsWith('--only='))
const TARGET_SLUGS = ONLY_ARG
  ? ONLY_ARG.slice('--only='.length)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : [...GENERATED_REGISTRY_SLUGS]
const OUT_DIR = join(process.cwd(), 'apps', 'web', 'public', 'previews')

const FULL_BLEED_SLUGS = new Set([
  'fluid-ink-ribbon',
  'still-pond-ripple',
  'mono-color-curtain',
  'image-accordion',
  'glass-bubble',
  'stone-skip',
  'sand-earth-globe',
])

function chromePath(): string {
  const found = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => p && existsSync(p))
  if (!found) throw new Error('Chrome/Edge not found; set CHROME_PATH')
  return found
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })

const port = 9861
const profile = mkdtempSync(join(tmpdir(), 'luva-previews-'))
const chrome = spawn(
  chromePath(),
  [
    '--headless=new',
    '--enable-webgl',
    '--use-gl=angle',
    '--ignore-gpu-blocklist',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
)

let target: { webSocketDebuggerUrl: string } | undefined
for (let i = 0; i < 40 && !target; i++) {
  await sleep(250)
  const list = await fetch(`http://127.0.0.1:${port}/json`)
    .then((r) => r.json() as Promise<{ type: string; webSocketDebuggerUrl: string }[]>)
    .catch(() => [])
  target = list.find((e) => e.type === 'page')
}
if (!target) throw new Error('Chrome did not start')

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const waiting = new Map<number, (v: { result?: unknown }) => void>()
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(String(event.data))
  if (msg.id) {
    waiting.get(msg.id)?.(msg)
    waiting.delete(msg.id)
  }
})
const send = (method: string, params: object = {}) =>
  new Promise<{ result?: unknown }>((resolve) => {
    waiting.set(++id, resolve)
    ws.send(JSON.stringify({ id, method, params }))
  })

await send('Network.enable')
await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDefaultBackgroundColorOverride', {
  color: { r: 9, g: 9, b: 11, a: 1 },
})

function runtimeUrl(slug: string): string {
  if (slug === 'glass-bubble') {
    return `${BASE}/runtime/glass-bubble/index.html?lang=en&theme=dark&title=Glass+Bubble`
  }
  return `${BASE}/en/runtime/${slug}?theme=dark`
}

let totalBytes = 0
for (const slug of TARGET_SLUGS) {
  const isBleed = FULL_BLEED_SLUGS.has(slug)
  const vw = isBleed ? 640 : 720
  const vh = isBleed ? 480 : 620
  await send('Emulation.setDeviceMetricsOverride', {
    width: vw,
    height: vh,
    deviceScaleFactor: 2,
    mobile: false,
  })
  await send('Page.navigate', { url: runtimeUrl(slug) })
  await sleep(slug === 'fluid-ink-ribbon' || slug === 'sand-earth-globe' ? 1400 : 1000)

  let clip: { x: number; y: number; width: number; height: number; scale: number } | undefined
  if (!isBleed) {
    const boxReply = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const main = document.querySelector('main');
        const target = main?.firstElementChild?.firstElementChild ?? main?.firstElementChild ?? document.body.firstElementChild;
        if (!target) return null;
        const r = target.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) return null;
        const pad = 12;
        const x = Math.max(0, r.left - pad);
        const y = Math.max(0, r.top - pad);
        const right = Math.min(window.innerWidth, r.right + pad);
        const bottom = Math.min(window.innerHeight, r.bottom + pad);
        return { x, y, width: right - x, height: bottom - y, scale: 1 };
      })()`,
    })
    const rect = (
      boxReply.result as {
        result?: { value?: { x: number; y: number; width: number; height: number; scale: number } }
      }
    )?.result?.value
    if (rect && rect.width > 60 && rect.height > 60) {
      clip = rect
    }
  } else if (slug !== 'glass-bubble' && slug !== 'image-accordion') {
    const boxReply = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const el = document.querySelector('canvas, [data-curtain-stage], .luva-stone-skip__stage') ?? document.querySelector('main > div');
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.height < 120) return null;
        return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: Math.min(window.innerWidth - r.left, r.width), height: Math.min(window.innerHeight - r.top, r.height), scale: 1 };
      })()`,
    })
    const rect = (
      boxReply.result as {
        result?: { value?: { x: number; y: number; width: number; height: number; scale: number } }
      }
    )?.result?.value
    if (rect && rect.width > 120 && rect.height > 120) {
      clip = rect
    }
  }

  const shot = await send('Page.captureScreenshot', {
    format: 'webp',
    quality: 84,
    ...(clip ? { clip } : {}),
  })
  const b64 = (shot.result as { data?: string })?.data
  if (!b64) throw new Error(`Failed screenshot for ${slug}`)
  const buf = Buffer.from(b64, 'base64')
  const outPath = join(OUT_DIR, `${slug}.webp`)
  writeFileSync(outPath, buf)
  totalBytes += buf.length
  console.log(`${slug}.webp (${(buf.length / 1024).toFixed(1)} KB)`)
}

console.log(`Captured ${TARGET_SLUGS.length} previews (${(totalBytes / 1024).toFixed(1)} KB total)`)
ws.close()
chrome.kill()
