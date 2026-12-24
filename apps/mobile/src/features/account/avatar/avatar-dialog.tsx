/** The photo editor: pick a photo, frame it in the circle, or remove the current one. */
import { launchImageLibraryAsync } from 'expo-image-picker'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

import { type PickedPhoto, photoProblem } from '../../../data/account/photo'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'
import { AvatarDropzone } from './avatar-dropzone'
import { AvatarCropper } from './crop/avatar-cropper'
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
  const { source } = useSession()
  const [photo, setPhoto] = useState<PickedPhoto | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [removing, setRemoving] = useState(false)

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
  const remove = async (close: () => void) => {
    setRemoving(true)
    setProblem(null)
    try {
      await source.updateUser({ image: null })
      onSaved(null)
      close()
    } catch {
      setProblem(m.avatarFailed)
    } finally {
      setRemoving(false)
    }
  }

  return (
    <DialogFrame title={m.avatarChange} closeLabel={m.avatarClose} onClosed={onClosed}>
      {(close) =>
        photo ? (
          <>
            <AvatarCropper key={photo.uri} photo={photo} onPickAnother={() => void browse()} />
            {/* the API has no photo upload yet, so saving stays off like on the web */}
            <Text
              style={[styles.note, { color: problem ? palette.danger : palette.mutedForeground }]}
            >
              {problem ?? m.avatarUploadSoon}
            </Text>
            <Button label={m.avatarSave} disabled onPress={close} style={styles.wide} />
          </>
        ) : (
          <>
            <AvatarDropzone problem={problem} onBrowse={() => void browse()} />
            {hasPhoto ? (
              <Button
                variant="ghost"
                label={m.avatarRemove}
                loading={removing}
                ink={palette.danger}
                icon={(color) => <StrokeIcon name="trash" color={color} size={16} />}
                onPress={() => void remove(close)}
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
