/** Asks for a name and an expiry, then creates the token. */
import { type CreatePatResponse, createPatRequestSchema } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { TokenSource } from '../../../data/account/token-source'
import { tokens } from '../../../i18n/account/tokens'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { TextField } from '../../../ui/controls/form/field'
import { Select } from '../../../ui/controls/form/select'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { Text } from '../../../ui/typography/text'

const EXPIRY_DAYS = [30, 90, 180, 365] as const
const NEVER = ''
const NAME_MAX = 100

export function TokenCreateForm({
  source,
  onCreated,
}: {
  source: TokenSource
  onCreated: (created: CreatePatResponse) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = tokens[locale]
  const [name, setName] = useState('')
  const [expiry, setExpiry] = useState('90')
  const [nameError, setNameError] = useState<string>()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const busy = state === 'busy'

  const submit = async () => {
    const request = createPatRequestSchema.safeParse({
      name,
      ...(expiry === NEVER ? {} : { expiresInDays: Number(expiry) }),
    })
    if (!request.success) {
      setNameError(name.trim().length > NAME_MAX ? m.nameTooLong : m.nameRequired)
      return
    }
    setNameError(undefined)
    setState('busy')
    try {
      onCreated(await source.create(request.data))
    } catch {
      setState('failed')
    }
  }

  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {m.createTitle}
      </Text>
      <TextField
        label={m.name}
        hint={m.nameHint}
        error={nameError}
        editable={!busy}
        value={name}
        autoComplete="off"
        returnKeyType="done"
        onSubmitEditing={() => void submit()}
        onChangeText={(value) => {
          setName(value)
          setNameError(undefined)
        }}
      />
      <Select
        label={m.expiry}
        value={expiry}
        disabled={busy}
        onChange={setExpiry}
        options={[
          ...EXPIRY_DAYS.map((days) => ({ value: String(days), label: m.days(days) })),
          { value: NEVER, label: m.never },
        ]}
      />
      {state === 'failed' ? <StatusBanner variant="error">{m.createFailed}</StatusBanner> : null}
      <Button size="lg" label={m.create} loading={busy} onPress={() => void submit()} />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  title: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
})
