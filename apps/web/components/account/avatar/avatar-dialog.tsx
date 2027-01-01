'use client'

import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { Button } from '@marketplace/web-kit/ui/button'
import { IconButton } from '@marketplace/web-kit/ui/icon-button'
import { IconClose } from '@marketplace/web-kit/ui/icons'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AvatarUploadUnavailableError,
  getProfileSource,
} from '../../../features/auth/profile-source'
import { useMessages } from '../../../i18n/client'
import { useModalLifecycle } from '../../effects/use-modal-lifecycle'
import { AvatarDropzone } from './avatar-dropzone'
import { IconTrash } from './avatar-icons'
import {
  exportAvatar,
  type LoadedPhoto,
  loadPhoto,
  PHOTO_ACCEPT,
  photoProblem,
} from './avatar-image'
import { AvatarCropper, CROP_DIAMETER } from './crop/avatar-cropper'
import type { CropState } from './crop/crop-math'
import { usePhotoDrop } from './use-photo-drop'

type Point = { x: number; y: number }
export type AvatarChange = { image: string | null; message: string }

/* The photo editor: pick or drop a photo, frame it in the circle, save. The
   panel rises out of a blur; a photo can be dropped anywhere on the dialog,
   also over the cropper to swap it. */
export function AvatarDialog({
  apiMode,
  hasPhoto,
  onSaved,
  onClose,
}: {
  apiMode: ApiMode
  hasPhoto: boolean
  onSaved: (change: AvatarChange) => void
  onClose: () => void
}) {
  const m = useMessages().account
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const cropRef = useRef<CropState>({ scale: 1, x: 0, y: 0 })
  const source = useMemo(() => getProfileSource(apiMode), [apiMode])
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null)
  const [revealFrom, setRevealFrom] = useState<Point | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<'save' | 'remove' | null>(null)

  useEffect(() => () => (photo ? URL.revokeObjectURL(photo.url) : undefined), [photo])

  const takeFile = useCallback(
    async (file: File, point: Point | null) => {
      const issue = photoProblem(file)
      if (issue) return setProblem(issue === 'not-image' ? m.avatarNotImage : m.avatarTooLarge)
      try {
        const loaded = await loadPhoto(file)
        setProblem(null)
        setRevealFrom(point)
        setPhoto(loaded)
      } catch {
        setProblem(m.avatarUnreadable)
      }
    },
    [m],
  )
  const dragging = usePhotoDrop(dialogRef, takeFile)

  const requestClose = useModalLifecycle(dialogRef, panelRef, onClose)

  const run = async (kind: 'save' | 'remove', task: () => Promise<AvatarChange>) => {
    setBusy(kind)
    setProblem(null)
    try {
      onSaved(await task())
      requestClose()
    } catch (error) {
      setProblem(
        error instanceof AvatarUploadUnavailableError ? m.avatarUploadSoon : m.avatarFailed,
      )
    } finally {
      setBusy(null)
    }
  }
  const save = () =>
    run('save', async () => {
      if (!photo) throw new Error('no-photo')
      const blob = await exportAvatar(photo, cropRef.current, CROP_DIAMETER)
      return { image: await source.uploadAvatar(blob), message: m.avatarSaved }
    })
  const remove = () =>
    run('remove', async () => {
      await source.removeAvatar()
      return { image: null, message: m.avatarRemoved }
    })

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[min(440px,calc(100vw-24px))] overflow-visible bg-transparent p-0 text-foreground backdrop:bg-stage/70 backdrop:backdrop-blur-sm"
    >
      <div
        ref={panelRef}
        data-dragging={dragging ? '' : undefined}
        className="relative flex flex-col gap-5 overflow-hidden rounded-card border border-border bg-card p-5 shadow-[0_30px_80px_-30px_var(--color-primary)] transition-[border-color] duration-300 data-dragging:border-primary sm:p-6"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent"
        />
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold">
            {m.avatarChange}
          </h2>
          <IconButton label={m.avatarClose} onClick={requestClose} className="-mr-2">
            <IconClose className="size-5" />
          </IconButton>
        </div>
        {photo ? (
          <AvatarCropper
            key={photo.url}
            photo={photo}
            revealFrom={revealFrom}
            cropRef={cropRef}
            onPickAnother={() => inputRef.current?.click()}
          />
        ) : (
          <AvatarDropzone
            dragging={dragging}
            problem={problem}
            onBrowse={() => inputRef.current?.click()}
          />
        )}
        {photo && dragging ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 flex items-center justify-center rounded-card border-2 border-dashed border-primary bg-card/85 text-sm font-medium text-primary"
          >
            {m.avatarDropActive}
          </div>
        ) : null}
        {photo && (problem || !source.canUploadAvatar) ? (
          <p
            role={problem ? 'alert' : undefined}
            className={`text-center text-sm ${problem && problem !== m.avatarUploadSoon ? 'text-danger' : 'text-muted-foreground'}`}
          >
            {problem ?? m.avatarUploadSoon}
          </p>
        ) : null}
        {photo ? (
          <Button
            onClick={save}
            loading={busy === 'save'}
            disabled={!source.canUploadAvatar}
            className="min-h-11 w-full"
          >
            {m.avatarSave}
          </Button>
        ) : hasPhoto ? (
          <Button
            variant="ghost"
            onClick={remove}
            loading={busy === 'remove'}
            className="min-h-11 w-full gap-2 text-danger hover:text-danger"
          >
            <IconTrash className="size-4" />
            {m.avatarRemove}
          </Button>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_ACCEPT}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void takeFile(file, null)
          }}
        />
      </div>
    </dialog>
  )
}
