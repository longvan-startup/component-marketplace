/**
 * Message protocol between the Luva page and a demo iframe. The iframe is
 * sandboxed (opaque origin in production), so the page checks the sender window
 * (`event.source`) instead of the origin, and only accepts this versioned shape.
 */
import type { DemoValues } from './demo-manifest'

export const DEMO_CHANNEL = 'luva-demo'
export const DEMO_PROTOCOL_VERSION = 1

/**
 * Sandbox flags for the demo iframes. Production keeps the opaque origin
 * (scripts only). The Next dev server refuses `/_next` requests from origin
 * `null`, so in development the frame also gets its real origin; without it
 * the runtime page loads with no CSS or JS.
 * @param env - the `NODE_ENV` value, read at build time by default
 * @returns the value for the iframe `sandbox` attribute
 */
export function demoFrameSandbox(env: string | undefined = process.env.NODE_ENV): string {
  return env === 'development' ? 'allow-scripts allow-same-origin' : 'allow-scripts'
}

export type DemoTheme = 'light' | 'dark'

export type DemoMessage =
  | { source: typeof DEMO_CHANNEL; version: typeof DEMO_PROTOCOL_VERSION; type: 'ready' }
  | {
      source: typeof DEMO_CHANNEL
      version: typeof DEMO_PROTOCOL_VERSION
      type: 'knobs'
      values: DemoValues
    }
  | {
      source: typeof DEMO_CHANNEL
      version: typeof DEMO_PROTOCOL_VERSION
      type: 'autoplay'
      on: boolean
    }
  | {
      source: typeof DEMO_CHANNEL
      version: typeof DEMO_PROTOCOL_VERSION
      type: 'theme'
      theme: DemoTheme
    }

export function createKnobsMessage(values: DemoValues): DemoMessage {
  return { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'knobs', values }
}

/** Asks the demo to play by itself (`on`) or to hand control back. */
export function createAutoplayMessage(on: boolean): DemoMessage {
  return { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'autoplay', on }
}

/** Syncs Light or Dark preview stage theme into the sandboxed demo iframe. */
export function createThemeMessage(theme: DemoTheme): DemoMessage {
  return { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'theme', theme }
}

function isDemoValues(value: unknown): value is DemoValues {
  if (!value || typeof value !== 'object') return false
  return Object.values(value).every((v) => typeof v === 'number' || typeof v === 'string')
}

/** Returns the message when `data` matches the protocol, otherwise null. */
export function parseDemoMessage(data: unknown): DemoMessage | null {
  if (!data || typeof data !== 'object') return null
  const record = data as Record<string, unknown>
  if (record.source !== DEMO_CHANNEL || record.version !== DEMO_PROTOCOL_VERSION) return null
  if (record.type === 'ready') {
    return { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'ready' }
  }
  if (record.type === 'knobs' && isDemoValues(record.values)) {
    return {
      source: DEMO_CHANNEL,
      version: DEMO_PROTOCOL_VERSION,
      type: 'knobs',
      values: record.values,
    }
  }
  if (record.type === 'autoplay' && typeof record.on === 'boolean') {
    return createAutoplayMessage(record.on)
  }
  if (record.type === 'theme' && (record.theme === 'light' || record.theme === 'dark')) {
    return createThemeMessage(record.theme)
  }
  return null
}
