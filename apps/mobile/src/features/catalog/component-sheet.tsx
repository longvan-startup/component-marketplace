import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, Text, View } from 'react-native'

import { resolveAccessTier } from '../../data/catalog-filter'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { BottomSheet } from '../../ui/bottom-sheet'
import { ScalePressable, TierBadge } from '../../ui/primitives'
import { CliVaultBox } from './cli-vault-box'

interface ComponentSheetProps {
  item: CatalogComponent | null
  onClose: () => void
  onOpenCommunity: () => void
}

export function ComponentSheet({ item, onClose, onOpenCommunity }: ComponentSheetProps) {
  const { palette } = useTheme()
  const { t } = useLocale()

  if (!item) return null
  const tier = resolveAccessTier(item)

  return (
    <BottomSheet
      visible={item !== null}
      title={item.name}
      dragHint={t('sheetDragHint')}
      closeLabel={t('close')}
      onClose={onClose}
    >
      <View style={styles.metaRow}>
        <TierBadge tier={tier} label={tier === 'pro' ? t('proTier') : t('freeTier')} />
        <Text style={[styles.metaText, { color: palette.mutedForeground }]}>
          {t('sheetVersion')}: v{item.latestVersion}
        </Text>
        <Text style={[styles.metaText, { color: palette.mutedForeground }]}>
          {t('sheetAuthor')}: @{item.author}
        </Text>
      </View>

      <Text style={[styles.description, { color: palette.foreground }]}>{item.description}</Text>

      <CliVaultBox name={item.name} slug={item.slug} />

      <View
        style={[styles.infoCard, { backgroundColor: palette.muted, borderColor: palette.border }]}
      >
        <Text style={[styles.infoNote, { color: palette.foreground }]}>
          {tier === 'pro' ? t('sheetProNote') : t('sheetFreeNote')}
        </Text>
        <Text style={[styles.infoLicense, { color: palette.mutedForeground }]}>
          {t('sheetLicense')}: {t('sheetLicenseValue')}
        </Text>
      </View>

      <ScalePressable
        onPress={() => {
          onClose()
          onOpenCommunity()
        }}
        accessibilityRole="button"
        accessibilityLabel={t('sheetDiscussCta')}
        style={[
          styles.discussBtn,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.discussText, { color: palette.foreground }]}>
          {t('sheetDiscussCta')}
        </Text>
      </ScalePressable>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.sm },
  metaText: { fontSize: 12, fontWeight: '600' },
  description: { fontSize: 14, lineHeight: 22 },
  infoCard: { borderRadius: RADII.control, borderWidth: 1, padding: SPACING.md, gap: 6 },
  infoNote: { fontSize: 13, lineHeight: 19, fontWeight: '500' },
  infoLicense: { fontSize: 12, lineHeight: 18 },
  discussBtn: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discussText: { fontSize: 14, fontWeight: '700' },
})
