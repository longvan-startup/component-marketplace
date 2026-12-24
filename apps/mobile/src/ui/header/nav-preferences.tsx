/** Theme and language rows at the foot of the menu. */
import type { ReactNode } from 'react'
import { type GestureResponderEvent, StyleSheet, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useAppearance } from '../../shell/appearance/appearance-context'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../icons'
import { ScalePressable } from '../primitives'
import { MONO } from '../typography/fonts'
import { Text } from '../typography/text'

function Segment({
  label,
  active,
  onPress,
  children,
}: {
  label: string
  active: boolean
  onPress: (event: GestureResponderEvent) => void
  children: (color: string) => ReactNode
}) {
  const { palette } = useTheme()
  return (
    <ScalePressable
      scaleTo={0.92}
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8 }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={[styles.segment, active && [styles.active, { backgroundColor: palette.surface }]]}
    >
      {children(active ? palette.foreground : palette.mutedForeground)}
    </ScalePressable>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  const { palette } = useTheme()
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: palette.mutedForeground }]}>{label}</Text>
      <View
        style={[
          styles.group,
          { backgroundColor: alpha(palette.muted, 0.7), borderColor: alpha(palette.border, 0.8) },
        ]}
      >
        {children}
      </View>
    </View>
  )
}

export function NavPreferences() {
  const { resolved } = useTheme()
  const { locale } = useLocale()
  const { switchTheme, switchLocale } = useAppearance()
  const m = layoutCopy[locale]
  return (
    <View style={styles.list}>
      <Row label={m.themeLabel}>
        {(['light', 'dark'] as const).map((theme) => (
          <Segment
            key={theme}
            active={theme === resolved}
            label={theme === 'light' ? m.toLight : m.toDark}
            onPress={({ nativeEvent }) =>
              switchTheme(theme, { x: nativeEvent.pageX, y: nativeEvent.pageY })
            }
          >
            {(color) => (
              <LuvaIcon name={theme === 'light' ? 'sun' : 'moon'} color={color} size={14} />
            )}
          </Segment>
        ))}
      </Row>
      <Row label={m.language}>
        {(['vi', 'en'] as const).map((code) => (
          <Segment
            key={code}
            active={code === locale}
            label={code === 'vi' ? 'Tiếng Việt' : 'English'}
            onPress={() => switchLocale(code)}
          >
            {(color) => <Text style={[styles.code, { color }]}>{code.toUpperCase()}</Text>}
          </Segment>
        ))}
      </Row>
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 14, lineHeight: 20 },
  group: { flexDirection: 'row', gap: 2, borderRadius: 999, borderWidth: 1, padding: 2 },
  segment: {
    width: 32,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { boxShadow: `0 1px 2px ${alpha(BLACK, 0.08)}` },
  code: { fontFamily: MONO, fontSize: 11, lineHeight: 16.5, fontWeight: '700' },
})
