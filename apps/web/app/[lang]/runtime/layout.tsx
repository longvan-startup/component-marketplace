import type { ReactNode } from 'react'
import { RuntimeThemeProvider } from '../../../features/demo/runtime-theme'

export default function RuntimeLayout({ children }: { children: ReactNode }) {
  return <RuntimeThemeProvider>{children}</RuntimeThemeProvider>
}
