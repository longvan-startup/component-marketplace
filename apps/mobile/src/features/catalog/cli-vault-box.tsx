import { useState } from 'react'
import { Clipboard, Platform, Share, StyleSheet, Text, Vibration, View } from 'react-native'

import { buildCliInstallCommand, type CliRunner } from '../../data/catalog-filter'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'

interface CliVaultBoxProps {
  name: string
  slug: string
}

const RUNNERS: readonly CliRunner[] = ['npx', 'bunx', 'pnpm']

export function CliVaultBox({ name, slug }: CliVaultBoxProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [runner, setRunner] = useState<CliRunner>('npx')
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)

  const command = buildCliInstallCommand(slug, runner)
  const copied = copiedCommand === command

  const handleCopy = () => {
    Clipboard.setString(command)
    setCopiedCommand(command)
    if (Platform.OS !== 'web') Vibration.vibrate(12)
  }

  const handleShare = async () => {
    try {
      await Share.share({ message: `${name} (${slug}): ${command}` })
    } catch {
      // User dismissed share sheet.
    }
  }

  return (
    <View style={[styles.cliBox, { backgroundColor: palette.stage }]}>
      <View style={styles.cliHeader}>
        <Text style={styles.cliHeading}>{t('sheetCliTitle')}</Text>
        <View style={styles.runnerRow}>
          {RUNNERS.map((entry) => {
            const active = runner === entry
            return (
              <ScalePressable
                key={entry}
                onPress={() => setRunner(entry)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.runnerChip,
                  { backgroundColor: active ? palette.primary : '#27272A' },
                ]}
              >
                <Text
                  style={[
                    styles.runnerText,
                    { color: active ? palette.primaryForeground : '#E4E4E7' },
                  ]}
                >
                  {entry}
                </Text>
              </ScalePressable>
            )
          })}
        </View>
      </View>

      <Text selectable style={styles.commandLine}>
        {command}
      </Text>

      <View style={styles.cliActions}>
        <ScalePressable
          onPress={handleCopy}
          accessibilityRole="button"
          accessibilityLabel={copied ? t('sheetCopiedCli') : t('sheetCopyCli')}
          style={[
            styles.copyButton,
            { backgroundColor: copied ? palette.accent : palette.primary },
          ]}
        >
          <LuvaIcon
            name={copied ? 'check' : 'copy'}
            color={copied ? palette.accentForeground : palette.primaryForeground}
            size={16}
          />
          <Text
            style={[
              styles.copyText,
              { color: copied ? palette.accentForeground : palette.primaryForeground },
            ]}
          >
            {copied ? t('sheetCopiedCli') : t('sheetCopyCli')}
          </Text>
        </ScalePressable>

        <ScalePressable
          onPress={() => {
            void handleShare()
          }}
          accessibilityRole="button"
          accessibilityLabel={t('sheetShareCli')}
          style={styles.shareButton}
        >
          <Text style={styles.shareText}>{t('sheetShareCli')}</Text>
        </ScalePressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  cliBox: { borderRadius: RADII.card, padding: SPACING.lg, gap: SPACING.md },
  cliHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  cliHeading: { color: '#E4E4E7', fontSize: 13, fontWeight: '700' },
  runnerRow: { flexDirection: 'row', gap: 6 },
  runnerChip: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  runnerText: { fontSize: 12, fontWeight: '700' },
  commandLine: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    backgroundColor: '#0E0E11',
    padding: SPACING.md,
    borderRadius: RADII.control,
  },
  cliActions: { flexDirection: 'row', gap: SPACING.sm },
  copyButton: {
    flex: 1,
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
  },
  copyText: { fontSize: 13, fontWeight: '700' },
  shareButton: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.control,
    borderWidth: 1,
    borderColor: '#3F3F46',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareText: { color: '#F4F4F5', fontSize: 13, fontWeight: '600' },
})
