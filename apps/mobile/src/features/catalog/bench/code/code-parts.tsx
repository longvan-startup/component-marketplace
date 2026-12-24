/** Text pieces of the code tab. */
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { useTheme } from '../../../../theme/theme-context'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'

export function Heading({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return (
    <Text accessibilityRole="header" style={[styles.heading, { color: palette.foreground }]}>
      {children}
    </Text>
  )
}

export function Para({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <Text style={[styles.para, { color: palette.mutedForeground }]}>{children}</Text>
}

export function BulletList({ items }: { items: readonly string[] }) {
  const { palette } = useTheme()
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.item}>
          <Text style={[styles.para, { color: palette.mutedForeground }]}>•</Text>
          <Text style={[styles.para, styles.grow, { color: palette.mutedForeground }]}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

/** Long lines scroll sideways or `wrap`; tall blocks scroll inside `maxHeight`. */
export function CodeBlock({
  code,
  maxHeight = 256,
  wrap = false,
  muted = false,
}: {
  code: string
  maxHeight?: number
  wrap?: boolean
  muted?: boolean
}) {
  const { palette } = useTheme()
  const text = (
    <Text
      selectable
      style={[styles.code, { color: muted ? palette.mutedForeground : palette.foreground }]}
    >
      {code}
    </Text>
  )
  return (
    <ScrollView
      nestedScrollEnabled
      style={[
        styles.block,
        { maxHeight, backgroundColor: palette.muted, borderColor: palette.border },
      ]}
    >
      {wrap ? (
        <View style={styles.pad}>{text}</View>
      ) : (
        <ScrollView horizontal nestedScrollEnabled contentContainerStyle={styles.pad}>
          {text}
        </ScrollView>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  heading: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  para: { fontSize: 14, lineHeight: 24 },
  list: { gap: 8 },
  item: { flexDirection: 'row', gap: 10 },
  grow: { flex: 1 },
  block: { flexGrow: 0, borderRadius: 16, borderWidth: 1 },
  pad: { padding: 16 },
  code: { fontFamily: MONO, fontSize: 12, lineHeight: 20 },
})
