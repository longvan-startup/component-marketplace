/** The plan card: which plan, until when, and a two-step cancel. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { formatDay } from '../../../data/account/format-day'
import { proState } from '../../../data/account/membership-source'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { pricingCopy } from '../../../i18n/pages/pricing'
import { useNav } from '../../../shell/nav/nav-context'
import { useMembership } from '../../../shell/session/membership-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { Text } from '../../../ui/typography/text'
import { ConfirmButtons } from '../confirm-buttons'

export function MembershipCard() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const { view } = useMembership()
  if (view.kind === 'signed-out') return null
  return (
    <Card style={styles.card}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {account[locale].planTitle}
      </Text>
      <PlanBody />
    </Card>
  )
}

function PlanBody() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = account[locale]
  const { view, reload } = useMembership()
  const muted = [styles.text, { color: palette.mutedForeground }]

  if (view.kind === 'unavailable') {
    return (
      <View style={styles.block}>
        <StatusBanner variant="error">{m.planUnavailable}</StatusBanner>
        <Button
          variant="secondary"
          label={m.retry}
          onPress={() => void reload()}
          style={styles.tall}
        />
      </View>
    )
  }
  if (view.kind !== 'ready') return <Text style={muted}>{m.planChecking}</Text>
  if (proState(view.membership) !== 'free') return <ProPlan />
  return (
    <View style={styles.block}>
      <Text style={muted}>{m.planFree}</Text>
      <Button
        label={m.planSeePlans}
        onPress={() => nav.open({ name: 'pricing' })}
        style={styles.tall}
      />
    </View>
  )
}

function ProPlan() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const pricing = pricingCopy[locale]
  const { view, busy, error, cancel } = useMembership()
  const [asking, setAsking] = useState(false)
  if (view.kind !== 'ready') return null
  const { currentPeriodEnd, provider } = view.membership
  const canceled = proState(view.membership) === 'canceled'
  const until = currentPeriodEnd ? formatDay(currentPeriodEnd, locale) : ''
  const status = canceled ? m.planCanceled : m.planPro
  return (
    <View style={styles.block}>
      <Text style={[styles.text, styles.strong, { color: palette.foreground }]}>
        {canceled ? pricing.canceledUntil(until) : pricing.proUntil(until)}
      </Text>
      <Text style={[styles.text, { color: palette.mutedForeground }]}>
        {provider === 'mock' ? `${status} ${pricing.upgradeNote}` : status}
      </Text>
      {canceled ? null : asking ? (
        <ConfirmButtons
          question={m.planCancelAsk}
          confirm={m.planCancelConfirm}
          cancel={m.cancel}
          busy={busy === 'cancel'}
          onConfirm={() => void cancel().then(() => setAsking(false))}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <Button
          variant="danger"
          label={m.planCancel}
          onPress={() => setAsking(true)}
          style={styles.tall}
        />
      )}
      {error ? <StatusBanner variant="error">{m.planCancelFailed}</StatusBanner> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 16 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  block: { alignItems: 'flex-start', gap: 12 },
  text: { fontSize: 14, lineHeight: 20 },
  strong: { fontWeight: '500' },
  tall: { height: 44 },
})
