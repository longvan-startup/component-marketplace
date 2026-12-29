/** Warns that a component is deprecated. Installing it stays possible. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'

export function DeprecationNotice({ item }: { item: CatalogComponent }) {
  const { palette } = useTheme()
  const m = catalogCopy[useLocale().locale].deprecation
  if (!item.isDeprecated) return null
  return (
    <View
      style={[
        styles.notice,
        { borderBottomColor: palette.border, backgroundColor: alpha(palette.danger, 0.12) },
      ]}
    >
      <Text style={[styles.text, { color: palette.danger }]}>
        {item.deprecationMessage ?? m.fallback}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  notice: { borderBottomWidth: 1, paddingHorizontal: 20, paddingVertical: 12 },
  text: { fontSize: 14, lineHeight: 20 },
})
