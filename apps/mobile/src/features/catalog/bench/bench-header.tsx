/** Popup header: name, version, tier, then the actions and the view tabs. */
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { resolveAccessTier } from '../../../data/catalog/catalog-view'
import { benchCopy } from '../../../i18n/catalog/bench'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Badge } from '../../../ui/controls/badge'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { BenchActions, type BenchActionsProps } from './bench-actions'

interface BenchHeaderProps extends BenchActionsProps {
  tabs: ReactNode
  onClose: () => void
}

export function BenchHeader(props: BenchHeaderProps) {
  const { item } = props
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const tier = resolveAccessTier(item)
  return (
    <View style={[styles.header, { borderBottomColor: palette.border }]}>
      <View style={styles.top}>
        <View style={styles.heading}>
          <Text
            numberOfLines={1}
            accessibilityRole="header"
            style={[styles.name, { color: palette.foreground }]}
          >
            {item.name}
          </Text>
          <Text
            style={[
              styles.version,
              {
                color: palette.mutedForeground,
                borderColor: palette.border,
                backgroundColor: alpha(palette.muted, 0.7),
              },
            ]}
          >
            v{item.latestVersion}
          </Text>
          <Badge
            label={tier === 'pro' ? 'Pro' : 'Free'}
            tone={tier === 'pro' ? 'accent' : 'success'}
          />
        </View>
        <ScalePressable
          onPress={props.onClose}
          accessibilityRole="button"
          accessibilityLabel={m.close}
          style={styles.close}
        >
          <LuvaIcon name="close" color={palette.foreground} size={20} />
        </ScalePressable>
      </View>
      <BenchActions {...props} />
      {props.tabs ? <View style={styles.tabs}>{props.tabs}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  header: { gap: 10, borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  heading: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, lineHeight: 24, fontWeight: '600', letterSpacing: -0.4 },
  version: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16.5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tabs: { alignItems: 'center' },
})
