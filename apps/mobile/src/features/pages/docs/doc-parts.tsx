/** Building blocks of the reading pages: header, numbered section, list, step, links. */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { BackLink } from './back-link'

export function DocPage({
  title,
  lead,
  onBack,
  children,
}: {
  title: string
  lead: string
  onBack: () => void
  children: ReactNode
}) {
  const { palette } = useTheme()
  return (
    <View style={styles.page}>
      <View style={[styles.header, { borderBottomColor: palette.border }]}>
        <BackLink onPress={onBack} />
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {title}
        </Text>
        <Text style={[styles.lead, { color: palette.mutedForeground }]}>{lead}</Text>
      </View>
      {children}
    </View>
  )
}

export function DocSection({
  index,
  title,
  children,
  onLayoutY,
}: {
  index: number
  title: string
  children: ReactNode
  onLayoutY?: (y: number) => void
}) {
  const { palette } = useTheme()
  return (
    <View
      style={styles.section}
      onLayout={onLayoutY && ((event) => onLayoutY(event.nativeEvent.layout.y))}
    >
      <View accessible accessibilityRole="header" accessibilityLabel={title} style={styles.heading}>
        <Text style={[styles.number, { color: palette.primary }]}>
          {String(index).padStart(2, '0')}
        </Text>
        <Text style={[styles.headingText, { color: palette.foreground }]}>{title}</Text>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  )
}

export function DocText({ children }: { children: string }) {
  const { palette } = useTheme()
  return <Text style={[styles.text, { color: palette.mutedForeground }]}>{children}</Text>
}

export function DocList({ items }: { items: readonly string[] }) {
  const { palette } = useTheme()
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.listRow}>
          <View style={[styles.bullet, { backgroundColor: palette.mutedForeground }]} />
          <Text style={[styles.text, styles.listText, { color: palette.mutedForeground }]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  )
}

export function DocStep({ n, text, children }: { n: number; text: string; children: ReactNode }) {
  const { palette } = useTheme()
  return (
    <View style={styles.step}>
      <View style={[styles.stepBadge, { borderColor: palette.border }]}>
        <Text style={[styles.stepNumber, { color: palette.foreground }]}>{n}</Text>
      </View>
      <View style={styles.stepBody}>
        <DocText>{text}</DocText>
        {children}
      </View>
    </View>
  )
}

export function DocLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { palette } = useTheme()
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={styles.link}>
      <Text style={[styles.linkText, { color: palette.primary }]}>{label}</Text>
    </Pressable>
  )
}

export function DocLinks({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <View style={[styles.links, { borderTopColor: palette.border }]}>{children}</View>
}

const styles = StyleSheet.create({
  /* the web's main padding (32) plus the article's own (16) */
  page: { paddingHorizontal: 16, paddingVertical: 48, gap: 40 },
  header: { borderBottomWidth: 1, paddingBottom: 32, gap: 12 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.75 },
  lead: { fontSize: 16, lineHeight: 28 },
  section: { gap: 16 },
  body: { gap: 12 },
  heading: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  number: { fontFamily: MONO, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  headingText: { flex: 1, fontSize: 20, lineHeight: 28, fontWeight: '600' },
  text: { fontSize: 14, lineHeight: 24 },
  list: { gap: 8 },
  listRow: { flexDirection: 'row', paddingLeft: 20 },
  bullet: { position: 'absolute', left: 6, top: 10, width: 5, height: 5, borderRadius: 3 },
  listText: { flex: 1 },
  step: { flexDirection: 'row', gap: 16 },
  stepBadge: {
    width: 24,
    height: 24,
    marginTop: 2,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  stepBody: { flex: 1 },
  link: { minHeight: LAYOUT.minTapTarget, justifyContent: 'center' },
  linkText: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 24,
    borderTopWidth: 1,
    paddingTop: 24,
  },
})
