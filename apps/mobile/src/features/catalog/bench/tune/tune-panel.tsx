/** Summary and tuning section below the stage. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { componentText, type DemoKnob, type DemoValues } from '../../../../data/web-copy/demo'
import { benchCopy } from '../../../../i18n/catalog/bench'
import { useLocale } from '../../../../i18n/locale-context'
import { alpha } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { ScalePressable } from '../../../../ui/primitives'
import { Text } from '../../../../ui/typography/text'
import { KnobControls } from './knob-controls'

interface TunePanelProps {
  item: CatalogComponent
  /** null when the component has no live demo */
  knobs: readonly DemoKnob[] | null
  values: DemoValues
  dirty: boolean
  onChange: (key: string, value: number | string) => void
  onReset: () => void
}

export function TunePanel({ item, knobs, values, dirty, onChange, onReset }: TunePanelProps) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  return (
    <View
      style={[
        knobs ? styles.aside : styles.plain,
        {
          borderTopColor: palette.border,
          backgroundColor: alpha(palette.muted, knobs ? 0.2 : 0.15),
        },
      ]}
    >
      <Text
        style={[
          styles.summary,
          { color: knobs ? palette.mutedForeground : alpha(palette.foreground, 0.9) },
        ]}
      >
        {componentText(item, locale).summary}
      </Text>
      {knobs ? null : (
        <Text style={[styles.none, { color: palette.mutedForeground }]}>{m.none}</Text>
      )}
      {knobs && knobs.length > 0 ? (
        <View style={[styles.tune, { borderTopColor: alpha(palette.border, 0.8) }]}>
          <View style={styles.tuneHead}>
            <Text style={[styles.tuneTitle, { color: palette.mutedForeground }]}>
              {m.tune.toUpperCase()}
            </Text>
            {dirty ? (
              <ScalePressable
                onPress={onReset}
                hitSlop={10}
                accessibilityRole="button"
                style={[
                  styles.reset,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.resetText, { color: palette.mutedForeground }]}>
                  {m.resetKnobs}
                </Text>
              </ScalePressable>
            ) : null}
          </View>
          <KnobControls knobs={knobs} values={values} onChange={onChange} />
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  aside: { gap: 20, borderTopWidth: 1, padding: 16 },
  /* the header above already draws the line */
  plain: { gap: 8, paddingHorizontal: 20, paddingVertical: 24 },
  summary: { fontSize: 14, lineHeight: 24 },
  none: { fontSize: 12, lineHeight: 16 },
  tune: { gap: 14, borderTopWidth: 1, paddingTop: 16 },
  tuneHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tuneTitle: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6 },
  reset: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  resetText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
})
