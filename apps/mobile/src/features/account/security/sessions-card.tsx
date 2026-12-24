/** Ends every session, this one too, after a second press. */
import { useState } from 'react'
import { StyleSheet } from 'react-native'

import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { ConfirmButtons } from '../confirm-buttons'
import { SectionHeading } from '../section-heading'

export function SessionsCard({ onSignedOut }: { onSignedOut: () => void }) {
  const { locale } = useLocale()
  const m = account[locale]
  const { pendingAction, signOutEverywhere } = useSession()
  const [asking, setAsking] = useState(false)
  const leave = async () => {
    if (!(await signOutEverywhere())) return
    onSignedOut()
    setAsking(false)
  }
  return (
    <Card style={styles.card}>
      <SectionHeading icon="devices" title={m.sessions} note={m.sessionsNote} />
      {asking ? (
        <ConfirmButtons
          question={m.askAll}
          confirm={m.confirmAll}
          cancel={m.cancel}
          busy={pendingAction === 'signOutEverywhere'}
          disabled={pendingAction !== null}
          onConfirm={() => void leave()}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <Button
          variant="danger"
          label={m.signOutAll}
          disabled={pendingAction !== null}
          onPress={() => setAsking(true)}
          style={styles.tall}
        />
      )}
    </Card>
  )
}

const styles = StyleSheet.create({ card: { gap: 20 }, tall: { height: 44 } })
