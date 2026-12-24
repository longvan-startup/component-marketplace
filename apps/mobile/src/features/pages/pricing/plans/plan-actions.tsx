/** The bottom of each plan card, for the plan the reader is on. */
import { StyleSheet, View } from 'react-native'

import { formatDay } from '../../../../data/account/format-day'
import { proState } from '../../../../data/account/membership-source'
import { useLocale } from '../../../../i18n/locale-context'
import { pricingCopy } from '../../../../i18n/pages/pricing'
import { useNav } from '../../../../shell/nav/nav-context'
import { useMembership } from '../../../../shell/session/membership-context'
import { alpha, WHITE, ZINC } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { ScalePressable } from '../../../../ui/primitives'
import { Text } from '../../../../ui/typography/text'

function StatusBox({ label, onDark = false }: { label: string; onDark?: boolean }) {
  const { palette } = useTheme()
  const look = onDark
    ? { borderStyle: 'dashed', borderColor: alpha(WHITE, 0.4), backgroundColor: alpha(WHITE, 0.04) }
    : { borderColor: palette.border, backgroundColor: alpha(palette.muted, 0.4) }
  return (
    <View style={[styles.box, styles.status, look as object]}>
      <Text style={[styles.text, { color: onDark ? WHITE : palette.foreground }]}>{label}</Text>
    </View>
  )
}

export function FreeAction() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = pricingCopy[locale]
  const { view } = useMembership()
  if (view.kind === 'loading') return <StatusBox label={m.checking} />
  if (view.kind === 'ready') {
    return <StatusBox label={proState(view.membership) === 'free' ? m.currentPlan : m.inPro} />
  }
  return (
    <ScalePressable
      onPress={() => nav.open({ name: 'register' })}
      accessibilityRole="button"
      style={[styles.box, { backgroundColor: palette.primary }]}
    >
      <Text style={[styles.free, { color: palette.primaryForeground }]}>{m.createFree}</Text>
    </ScalePressable>
  )
}

export function ProAction() {
  const { locale } = useLocale()
  const nav = useNav()
  const m = pricingCopy[locale]
  const { view, busy, error, checkout } = useMembership()

  if (view.kind === 'loading') return <StatusBox onDark label={m.checking} />
  if (view.kind === 'unavailable' || error === 'checkout-closed') {
    return <StatusBox onDark label={m.proStatus} />
  }
  if (view.kind === 'signed-out') {
    return <ProButton label={m.signInForPro} onPress={() => nav.open({ name: 'login' })} />
  }

  const state = proState(view.membership)
  const end = view.membership.currentPeriodEnd
  const until = end ? formatDay(end, locale) : ''
  if (state === 'active') {
    return <StatusBox onDark label={`${m.currentPlan} · ${m.proUntil(until)}`} />
  }
  if (state === 'canceled') return <StatusBox onDark label={m.canceledUntil(until)} />

  const problem = {
    unauthenticated: m.sessionExpired,
    'plan-conflict': m.planConflict,
    'no-subscription': m.actionFailed,
    failed: m.actionFailed,
  }
  return (
    <View style={styles.block}>
      <ProButton
        label={busy === 'checkout' ? m.upgrading : m.upgrade}
        busy={busy !== null}
        onPress={() => void checkout()}
      />
      <Text style={styles.note}>{m.upgradeNote}</Text>
      {error ? (
        <Text accessibilityRole="alert" style={styles.problem}>
          {problem[error]}
        </Text>
      ) : null}
    </View>
  )
}

function ProButton({
  label,
  busy = false,
  onPress,
}: {
  label: string
  busy?: boolean
  onPress: () => void
}) {
  return (
    <ScalePressable
      scaleTo={0.98}
      disabled={busy}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ busy }}
      style={[styles.box, styles.white, busy && styles.busy]}
    >
      <Text style={styles.pro}>{label}</Text>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  box: {
    height: 48,
    borderRadius: 999,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: { borderWidth: 1 },
  text: { fontSize: 14, lineHeight: 20, fontWeight: '500', textAlign: 'center' },
  free: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  white: { backgroundColor: WHITE, boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)' },
  busy: { opacity: 0.7 },
  pro: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: ZINC[950] },
  block: { gap: 8 },
  note: { fontSize: 12, lineHeight: 16, textAlign: 'center', color: alpha(WHITE, 0.8) },
  problem: { fontSize: 14, lineHeight: 20, textAlign: 'center', color: WHITE },
})
