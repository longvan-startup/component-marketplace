/** Files of the verified release, or the step that unlocks a Pro source. */
import type { CatalogComponent } from '@marketplace/shared'
import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { fetchRelease, type ReleaseResult } from '../../../../data/catalog/registry-client'
import { benchCopy } from '../../../../i18n/catalog/bench'
import { useLocale } from '../../../../i18n/locale-context'
import { useTheme } from '../../../../theme/theme-context'
import { Button } from '../../../../ui/controls/button'
import { CopyButton } from '../../../../ui/controls/copy-button'
import { ScalePressable } from '../../../../ui/primitives'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'
import { CodeBlock, Heading, Para } from './code-parts'

export interface SourceAccess {
  apiBaseUrl: string
  /** false while the catalog shows demo data */
  live: boolean
  onSignIn: () => void
  onOpenPricing: () => void
}

export function SourceFiles({ item, access }: { item: CatalogComponent; access: SourceAccess }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].source
  const { apiBaseUrl, live } = access
  const [result, setResult] = useState<ReleaseResult | null>(null)
  const [path, setPath] = useState('')
  const request = useRef(0)

  const load = useCallback(async () => {
    request.current += 1
    const current = request.current
    setResult(null)
    const next = await fetchRelease(item, { apiBaseUrl, live })
    if (request.current === current) setResult(next)
  }, [item, apiBaseUrl, live])
  useEffect(() => {
    void load()
    return () => {
      request.current += 1
    }
  }, [load])

  const release = result?.status === 'ready' ? result.release : null
  const file =
    release?.files.find((entry) => entry.path === path) ??
    release?.files.find((entry) => entry.path.endsWith('.tsx')) ??
    release?.files[0]
  const signIn = result?.status === 'unauthenticated'

  return (
    <View style={styles.section}>
      <Heading>{m.title}</Heading>
      {release ? (
        <Text style={[styles.version, { color: palette.mutedForeground }]}>
          {m.version(release.version)}
        </Text>
      ) : null}
      {!result ? <Para>{m.loading}</Para> : null}
      {result?.status === 'mock' ? <Para>{m.mockMode}</Para> : null}
      {signIn || result?.status === 'membership-required' ? (
        <View style={styles.notice}>
          <Para>{signIn ? m.restrictedSignIn : m.restrictedMembership}</Para>
          <Button
            label={signIn ? m.signIn : m.viewPricing}
            onPress={signIn ? access.onSignIn : access.onOpenPricing}
            style={styles.tall}
          />
        </View>
      ) : null}
      {result?.status === 'unavailable' ? (
        <View style={styles.notice}>
          <Para>{m.failed}</Para>
          <Button
            label={m.reload}
            variant="ghost"
            onPress={() => void load()}
            style={styles.tall}
          />
        </View>
      ) : null}
      {release && file ? (
        <>
          <CopyButton label={m.copy(file.path)} value={file.content} />
          <View style={styles.files}>
            {release.files.map((entry) => {
              const on = entry.path === file.path
              return (
                <ScalePressable
                  key={entry.path}
                  onPress={() => setPath(entry.path)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[
                    styles.file,
                    {
                      backgroundColor: on ? palette.primary : palette.surface,
                      borderColor: on ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.path,
                      { color: on ? palette.primaryForeground : palette.foreground },
                    ]}
                  >
                    {entry.path}
                  </Text>
                </ScalePressable>
              )
            })}
          </View>
          <CodeBlock code={file.content} maxHeight={512} />
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  version: { fontSize: 12, lineHeight: 16 },
  notice: { alignItems: 'flex-start', gap: 12 },
  tall: { height: 44 },
  files: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  file: {
    minHeight: 44,
    maxWidth: '100%',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  path: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
})
