/**
 * @marketplace/shared — shared constants, utilities & API contracts.
 * Contracts (`src/contracts/`) are the single source of truth for API
 * payloads consumed by BOTH apps; apps never redeclare these shapes.
 */

export * from './contracts/admin'
export * from './contracts/admin-access'
export * from './contracts/auth'
export * from './contracts/avatar'
export * from './contracts/catalog'
export * from './contracts/chat'
export * from './contracts/common'
export * from './contracts/community'
export * from './contracts/community-media'
export * from './contracts/control-room'
export * from './contracts/membership'
export * from './contracts/notifications'
export * from './contracts/permissions'
export * from './contracts/realtime'
export * from './contracts/releases'
export * from './contracts/tokens'
export * from './reactions'

export const APP_NAME = 'component-marketplace'
export const APP_VERSION = '0.1.0'

export interface AppInfo {
  name: string
  version: string
}

export function getAppInfo(): AppInfo {
  return { name: APP_NAME, version: APP_VERSION }
}
