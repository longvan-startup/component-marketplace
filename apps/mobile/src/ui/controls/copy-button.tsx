/** Copies text and says so for two seconds. */
import * as Clipboard from 'expo-clipboard'
import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'

import { benchCopy } from '../../i18n/catalog/bench'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'
import { Text } from '../typography/text'

export type CopyStatus = 'idle' | 'copied' | 'failed'
const RESET_MS = 2000

export function useCopy(): [CopyStatus, (value: string) => Promise<void>] {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = useCallback(async (value: string) => {
    const ok = await Clipboard.setStringAsync(value).catch(() => false)
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), RESET_MS)
  }, [])
  return [status, copy]
}

export function CopyButton({
  label,
  value,
  muted = false,
}: {
  label: string
  value: string
  muted?: boolean
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].guide
  const [status, copy] = useCopy()
  return (
    <ScalePressable
      onPress={() => void copy(value)}
      accessibilityRole="button"
      style={[styles.button, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      <Text
        accessibilityLiveRegion="polite"
        style={[styles.text, { color: muted ? palette.mutedForeground : palette.foreground }]}
      >
        {status === 'copied' ? m.copied : status === 'failed' ? m.copyFailed : label}
      </Text>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    maxWidth: '100%',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  text: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
