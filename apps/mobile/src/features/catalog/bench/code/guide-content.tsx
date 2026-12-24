/** Requirements, usage example, props table, behaviour and license of a component. */
import { StyleSheet, View } from 'react-native'

import type { DemoGuide } from '../../../../data/web-copy/demo'
import { benchCopy } from '../../../../i18n/catalog/bench'
import { useLocale } from '../../../../i18n/locale-context'
import { useTheme } from '../../../../theme/theme-context'
import { CopyButton } from '../../../../ui/controls/copy-button'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'
import { BulletList, CodeBlock, Heading, Para } from './code-parts'

function PropsTable({ rows }: { rows: DemoGuide['props'] }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].guide
  const head = [styles.cell, styles.headText, { color: palette.mutedForeground }]
  const body = [styles.cell, { color: palette.mutedForeground }]
  return (
    <View style={[styles.table, { borderColor: palette.border }]}>
      <View style={[styles.row, { backgroundColor: palette.muted }]}>
        <Text style={[head, styles.w18]}>Prop</Text>
        <Text style={[head, styles.w24]}>{m.type}</Text>
        <Text style={[head, styles.w18]}>{m.defaultValue}</Text>
        <Text style={[head, styles.rest]}>{m.description}</Text>
      </View>
      {rows.map((row) => (
        <View key={row.name} style={[styles.row, styles.line, { borderTopColor: palette.border }]}>
          <Text style={[styles.cell, styles.mono, styles.w18, { color: palette.foreground }]}>
            {row.name}
          </Text>
          <Text style={[body, styles.mono, styles.w24]}>{row.type}</Text>
          <Text style={[body, styles.w18]}>{row.defaultValue ?? m.noDefault}</Text>
          <Text style={[body, styles.rest]}>{row.description}</Text>
        </View>
      ))}
    </View>
  )
}

export function GuideContent({ guide }: { guide: DemoGuide }) {
  const { locale } = useLocale()
  const m = benchCopy[locale].guide
  return (
    <>
      <View style={styles.section}>
        <Heading>{m.requirements}</Heading>
        <BulletList items={guide.requirements} />
      </View>
      <View style={styles.section}>
        <Heading>{m.install}</Heading>
        <Para>{guide.install}</Para>
      </View>
      <View style={styles.section}>
        <View style={styles.usage}>
          <Heading>{m.usage}</Heading>
          <CopyButton label={m.copyExample} value={guide.usage} />
        </View>
        <CodeBlock code={guide.usage} maxHeight={320} />
      </View>
      {guide.props.length > 0 ? (
        <View style={styles.section}>
          <Heading>{m.props}</Heading>
          <PropsTable rows={guide.props} />
        </View>
      ) : null}
      {guide.behavior.length > 0 ? (
        <View style={styles.section}>
          <Heading>{m.behavior}</Heading>
          <BulletList items={guide.behavior} />
        </View>
      ) : null}
      <View style={styles.section}>
        <Heading>{m.license}</Heading>
        <Para>{guide.license}</Para>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  usage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  table: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  line: { borderTopWidth: 1 },
  cell: { padding: 8, fontSize: 12, lineHeight: 20 },
  headText: { fontWeight: '500' },
  mono: { fontFamily: MONO },
  w18: { width: '18%' },
  w24: { width: '24%' },
  rest: { flex: 1 },
})
