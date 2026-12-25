import { Platform } from 'react-native'

/** System monospace, the first entries of the web --font-mono stack. */
export const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' })
