import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { type ApiHealthResult, pingApiHealth } from '../../data/auth-client'
import type { Locale } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING, type ThemePreference } from '../../theme/tokens'
import { ScalePressable } from '../../ui/primitives'

interface PreferencesCardProps {
  apiBaseUrl: string
}

export function PreferencesCard({ apiBaseUrl }: PreferencesCardProps) {
  const { palette, preference, setPreference } = useTheme()
  const { locale, setLocale, t } = useLocale()
  const [health, setHealth] = useState<ApiHealthResult | null>(null)
  const [checking, setChecking] = useState(false)

  const themeOptions: { id: ThemePreference; label: string }[] = [
    { id: 'system', label: t('accountThemeSystem') },
    { id: 'light', label: t('accountThemeLight') },
    { id: 'dark', label: t('accountThemeDark') },
  ]

  const langOptions: { id: Locale; label: string }[] = [
    { id: 'vi', label: 'Tiếng Việt' },
    { id: 'en', label: 'English' },
  ]

  const handlePing = async () => {
    setChecking(true)
    const result = await pingApiHealth(apiBaseUrl)
    setHealth(result)
    setChecking(false)
  }

  return (
    <View style={styles.stack}>
      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Text style={[styles.heading, { color: palette.foreground }]}>
          {t('accountAppearanceHeading')}
        </Text>
        <View style={styles.optionRow}>
          {themeOptions.map((opt) => {
            const active = preference === opt.id
            return (
              <ScalePressable
                key={opt.id}
                onPress={() => setPreference(opt.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.optionBtn,
                  {
                    backgroundColor: active ? palette.primary : palette.muted,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: active ? palette.primaryForeground : palette.foreground },
                  ]}
                >
                  {opt.label}
                </Text>
              </ScalePressable>
            )
          })}
        </View>
      </View>

      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Text style={[styles.heading, { color: palette.foreground }]}>
          {t('accountLanguageHeading')}
        </Text>
        <View style={styles.optionRow}>
          {langOptions.map((opt) => {
            const active = locale === opt.id
            return (
              <ScalePressable
                key={opt.id}
                onPress={() => setLocale(opt.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.optionBtn,
                  {
                    backgroundColor: active ? palette.primary : palette.muted,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: active ? palette.primaryForeground : palette.foreground },
                  ]}
                >
                  {opt.label}
                </Text>
              </ScalePressable>
            )
          })}
        </View>
      </View>

      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Text style={[styles.heading, { color: palette.foreground }]}>
          {t('accountMembershipHeading')}
        </Text>
        <Text style={[styles.note, { color: palette.mutedForeground }]}>
          {t('accountPlanNote')}
        </Text>
      </View>

      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Text style={[styles.heading, { color: palette.foreground }]}>
          {t('accountApiHeading')}
        </Text>
        <Text style={[styles.urlText, { color: palette.mutedForeground }]}>{apiBaseUrl}</Text>
        <View style={styles.pingRow}>
          <ScalePressable
            disabled={checking}
            onPress={() => {
              void handlePing()
            }}
            accessibilityRole="button"
            accessibilityLabel={t('accountPingApi')}
            style={[styles.pingBtn, { borderColor: palette.border }]}
          >
            <Text style={[styles.pingBtnText, { color: palette.foreground }]}>
              {t('accountPingApi')}
            </Text>
          </ScalePressable>

          {health ? (
            <Text
              style={[styles.healthStatus, { color: health.ok ? palette.accent : palette.danger }]}
            >
              {health.ok ? `${t('accountPingOk')} (${health.latencyMs}ms)` : t('accountPingFail')}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stack: { gap: SPACING.md },
  card: { borderRadius: RADII.card, borderWidth: 1, padding: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: 15, fontWeight: '700' },
  optionRow: { flexDirection: 'row', gap: SPACING.sm },
  optionBtn: {
    flex: 1,
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  optionText: { fontSize: 13, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 20 },
  urlText: { fontSize: 12, fontWeight: '600' },
  pingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  pingBtn: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pingBtnText: { fontSize: 13, fontWeight: '700' },
  healthStatus: { fontSize: 12, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
})
