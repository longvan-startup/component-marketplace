/** Code tab: usage guide, install command and the released source files. */
import type { CatalogComponent } from '@marketplace/shared'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { freeCommand, proCommand, proConfig } from '../../../../data/catalog/install-commands'
import { componentText, type DemoGuide } from '../../../../data/web-copy/demo'
import { benchCopy } from '../../../../i18n/catalog/bench'
import { useLocale } from '../../../../i18n/locale-context'
import { useTheme } from '../../../../theme/theme-context'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../../web-url'
import { Heading, Para } from './code-parts'
import { CommandBlock } from './command-block'
import { GuideContent } from './guide-content'
import { type SourceAccess, SourceFiles } from './source-files'

function InstallSection({
  item,
  onOpenSecurity,
}: {
  item: CatalogComponent
  onOpenSecurity: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].install
  const pro = item.accessTier === 'pro'
  return (
    <Divided>
      <Heading>{m.title}</Heading>
      <Para>{pro ? m.proHint : m.freeHint}</Para>
      {pro ? (
        <>
          <Text style={[styles.file, { color: palette.mutedForeground }]}>{m.configLabel}</Text>
          <CommandBlock label={m.copyConfig} value={proConfig(WEB_BASE_URL)} />
          <CommandBlock label={m.copyCommand} value={proCommand(item.slug)} />
          <Text
            accessibilityRole="link"
            onPress={onOpenSecurity}
            style={[styles.link, { color: palette.primary }]}
          >
            {m.tokenLink}
          </Text>
        </>
      ) : (
        <CommandBlock label={m.copyCommand} value={freeCommand(WEB_BASE_URL, item.slug)} />
      )}
    </Divided>
  )
}

export function Divided({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <View style={[styles.divided, { borderTopColor: palette.border }]}>{children}</View>
}

export function CodePanel({
  item,
  guide,
  access,
  onOpenSecurity,
}: {
  item: CatalogComponent
  guide: DemoGuide
  access: SourceAccess
  onOpenSecurity: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  return (
    <ScrollView
      nestedScrollEnabled
      style={[styles.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { borderBottomColor: palette.border }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {benchCopy[locale].popup.use(item.name)}
        </Text>
        <Para>{componentText(item, locale).summary}</Para>
      </View>
      <GuideContent guide={guide} />
      {access.live ? <InstallSection item={item} onOpenSecurity={onOpenSecurity} /> : null}
      <Divided>
        <SourceFiles item={item} access={access} />
      </Divided>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 16, borderWidth: 1 },
  content: { gap: 28, padding: 16 },
  header: { gap: 8, borderBottomWidth: 1, paddingBottom: 20 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.5 },
  divided: { gap: 4, borderTopWidth: 1, paddingTop: 24 },
  file: { marginTop: 16, fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  link: { marginTop: 12, paddingVertical: 12, fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
