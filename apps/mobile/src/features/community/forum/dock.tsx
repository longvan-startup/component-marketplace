/** Segmented bar with a pill that slides under the chosen option: sort order and topics. */
import { useState } from 'react'
import { type LayoutRectangle, StyleSheet, View } from 'react-native'

import { alpha, BLACK, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { DockPill } from '../../../ui/dock/dock-pill'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'

interface DockOption<T extends string> {
  id: T
  label: string
}

export function Dock<T extends string>({
  label,
  options,
  active,
  solid = false,
  onChange,
}: {
  label: string
  options: readonly DockOption<T>[]
  active: T
  /** filled pill with a light sweep, on a wrapping bar */
  solid?: boolean
  onChange: (id: T) => void
}) {
  const { palette } = useTheme()
  const [boxes, setBoxes] = useState<Partial<Record<T, LayoutRectangle>>>({})
  const target = boxes[active]
  const ink = solid ? palette.primaryForeground : palette.primary
  const box = solid ? styles.tagOption : styles.sortOption
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[
        styles.dock,
        solid ? styles.tags : styles.sorts,
        {
          borderColor: alpha(palette.border, 0.8),
          backgroundColor: solid ? alpha(palette.surface, 0.85) : palette.surface,
          boxShadow: solid ? `0 1px 2px ${alpha(BLACK, 0.05)}` : undefined,
        },
      ]}
    >
      {target ? (
        <DockPill
          target={target}
          color={solid ? palette.primary : alpha(palette.primary, 0.16)}
          sheen={solid ? WHITE : undefined}
          radius={box.borderRadius}
        />
      ) : null}
      {options.map(({ id, label: text }) => (
        <View
          key={id}
          onLayout={(event) => {
            const { layout } = event.nativeEvent
            setBoxes((current) => ({ ...current, [id]: layout }))
          }}
        >
          <ScalePressable
            onPress={() => onChange(id)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: id === active }}
            style={box}
          >
            <Text
              numberOfLines={1}
              style={[styles.text, { color: id === active ? ink : palette.mutedForeground }]}
            >
              {text}
            </Text>
          </ScalePressable>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  dock: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 4,
  },
  sorts: { gap: 2, borderRadius: 12 },
  tags: { flexWrap: 'wrap', gap: 4, borderRadius: 16 },
  sortOption: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  tagOption: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
})
