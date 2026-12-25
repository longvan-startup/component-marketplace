/** The photo editor: pick a photo, frame it in the circle, or remove the current one. */
import { launchImageLibraryAsync } from 'expo-image-picker'
import { useMemo, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'

import {
  createDemoAvatarSource,
  createHttpAvatarSource,
  uploadUnavailable,
} from '../../../data/account/avatar-source'
import { type PickedPhoto, photoProblem } from '../../../data/account/photo'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'
import { AvatarDropzone } from './avatar-dropzone'
import { AvatarCropper, type ReadCrop } from './crop/avatar-cropper'
import { exportAvatar } from './crop/export-avatar'
import { DialogFrame } from './dialog-frame'

interface AvatarDialogProps {
  hasPhoto: boolean
  onSaved: (image: string | null) => void
  onClosed: () => void
}

async function pickPhoto(): Promise<PickedPhoto | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 })
  const asset = result.assets?.[0]
  if (!asset) return null
  const { uri, width, height, mimeType, fileSize } = asset
  return { uri, width, height, type: mimeType, bytes: fileSize }
}

export function AvatarDialog({ hasPhoto, onSaved, onClosed }: AvatarDialogProps) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const { mode, apiBaseUrl } = useSession()
  const source = useMemo(
    () =>
      mode === 'live' ? createHttpAvatarSource({ baseUrl: apiBaseUrl }) : createDemoAvatarSource(),
    [mode, apiBaseUrl],
  )
  const cropRef = useRef<ReadCrop | null>(null)
  const [photo, setPhoto] = useState<PickedPhoto | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const browse = async () => {
    try {
      const picked = await pickPhoto()
      if (!picked) return
      const issue = photoProblem(picked)
      const words = {
        'not-image': m.avatarNotImage,
        'too-large': m.avatarTooLarge,
        unreadable: m.avatarUnreadable,
      }
      setProblem(issue ? words[issue] : null)
      if (!issue) setPhoto(picked)
    } catch {
      setProblem(m.avatarUnreadable)
    }
  }
  const run = async (task: () => Promise<string | null>, close: () => void) => {
    setBusy(true)
    setProblem(null)
    try {
      onSaved(await task())
      close()
    } catch (error) {
      setProblem(uploadUnavailable(error) ? m.avatarUploadSoon : m.avatarFailed)
    } finally {
      setBusy(false)
    }
  }
  const save = async () => {
    const crop = cropRef.current?.()
    if (!photo || !crop) throw new Error('no-photo')
    return source.upload(await exportAvatar(photo, crop))
  }
  const remove = async () => {
    await source.remove()
    return null
  }

  return (
    <DialogFrame title={m.avatarChange} closeLabel={m.avatarClose} onClosed={onClosed}>
      {(close) =>
        photo ? (
          <>
            <AvatarCropper
              key={photo.uri}
              photo={photo}
              cropRef={cropRef}
              onPickAnother={() => void browse()}
            />
            {problem ? (
              <Text
                accessibilityRole="alert"
                style={[
                  styles.note,
                  {
                    color:
                      problem === m.avatarUploadSoon ? palette.mutedForeground : palette.danger,
                  },
                ]}
              >
                {problem}
              </Text>
            ) : null}
            <Button
              label={m.avatarSave}
              loading={busy}
              onPress={() => void run(save, close)}
              style={styles.wide}
            />
          </>
        ) : (
          <>
            <AvatarDropzone problem={problem} onBrowse={() => void browse()} />
            {hasPhoto ? (
              <Button
                variant="ghost"
                label={m.avatarRemove}
                loading={busy}
                ink={palette.danger}
                icon={(color) => <StrokeIcon name="trash" color={color} size={16} />}
                onPress={() => void run(remove, close)}
                style={styles.wide}
              />
            ) : null}
          </>
        )
      }
    </DialogFrame>
  )
}

const styles = StyleSheet.create({
  note: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  wide: { height: 44, alignSelf: 'stretch' },
})
