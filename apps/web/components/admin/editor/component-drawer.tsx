'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { AdminRequestError } from '../../../features/admin/admin-source'
import { useMessages } from '../../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { Button } from '../../ui/button'
import { IconButton } from '../../ui/icon-button'
import { IconClose } from '../../ui/icons'
import { useAdminData } from '../admin-data'
import { ComponentForm, FormSkeleton } from './component-form'
import {
  emptyValues,
  type FieldError,
  type FormValues,
  toCreateRequest,
  toUpdateRequest,
  validate,
  valuesFrom,
} from './form-state'

/* The create and edit drawer: a glass panel that slides in from the right out
   of a blur. Editing loads the description, tags and price first. Saving
   updates the shared list, so the table and overview change at once. */
export function ComponentDrawer({ slug }: { slug: string | null }) {
  const t = useMessages().admin.catalog
  const { items, source, upsert, closeEditor, announce } = useAdminData()
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const item = slug ? items.find((row) => row.slug === slug) : undefined
  const [initial, setInitial] = useState<FormValues | null>(slug ? null : emptyValues())
  const [values, setValues] = useState<FormValues>(emptyValues())
  const [detailsKnown, setDetailsKnown] = useState(!slug)
  const [errors, setErrors] = useState<Set<FieldError>>(new Set())
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  // Load once per drawer; later list updates must not reset the form.
  // biome-ignore lint/correctness/useExhaustiveDependencies: item is read on open only.
  useEffect(() => {
    if (!slug || !item) return
    let live = true
    void source.details(slug).then((details) => {
      if (!live) return
      const loaded = valuesFrom(item, details)
      setInitial(loaded)
      setValues(loaded)
      setDetailsKnown(details !== null)
    })
    return () => {
      live = false
    }
  }, [slug, source])

  const requestClose = () => {
    const gsap = gsapRef.current
    if (!gsap || !panelRef.current) return dialogRef.current?.close()
    gsap.to(panelRef.current, {
      x: 40,
      opacity: 0,
      filter: 'blur(8px)',
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => dialogRef.current?.close(),
    })
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.addEventListener('close', closeEditor)
    return () => dialog.removeEventListener('close', closeEditor)
  }, [closeEditor])

  useGsapScope(panelRef, ({ gsap, scope }) => {
    gsapRef.current = gsap
    gsap.fromTo(
      scope,
      { x: 60, opacity: 0, filter: 'blur(12px)' },
      {
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'expo.out',
        clearProps: 'filter',
      },
    )
    return () => {
      gsapRef.current = null
    }
  })

  const change = (patch: Partial<FormValues>) => {
    const next = { ...values, ...patch }
    setValues(next)
    if (tried) setErrors(validate(next, detailsKnown))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setTried(true)
    const found = validate(values, detailsKnown)
    setErrors(found)
    if (found.size || !initial) return
    setSaving(true)
    setFailure(null)
    try {
      const saved = slug
        ? await source.update(slug, toUpdateRequest(values, initial, detailsKnown))
        : await source.create(toCreateRequest(values))
      upsert(saved, slug ?? undefined)
      announce(slug ? t.saved(saved.name) : t.created(saved.name))
      requestClose()
    } catch (error) {
      const conflict = error instanceof AdminRequestError && error.status === 409
      setFailure(conflict ? t.errConflict : t.errFailed)
    } finally {
      setSaving(false)
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onClick={(event) => event.target === event.currentTarget && requestClose()}
      className="ml-auto mr-0 h-dvh max-h-none w-[min(540px,100vw)] max-w-none bg-transparent p-0 sm:p-3 backdrop:bg-stage/45 backdrop:backdrop-blur-sm"
    >
      <div
        ref={panelRef}
        className="flex h-full flex-col overflow-hidden border-border/60 bg-card/80 shadow-[0_30px_90px_-30px_var(--color-primary)] backdrop-blur-2xl backdrop-saturate-150 sm:rounded-[28px] sm:border"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border/60 px-6 py-4">
          <div className="flex min-w-0 flex-col">
            <h2 id={titleId} className="text-lg font-semibold text-foreground">
              {slug ? t.editTitle : t.createTitle}
            </h2>
            {slug ? (
              <p className="truncate font-mono text-xs text-muted-foreground">{slug}</p>
            ) : null}
          </div>
          <IconButton label={t.close} onClick={requestClose} className="-mr-2">
            <IconClose className="size-5" />
          </IconButton>
        </div>
        <form
          id={`${titleId}-form`}
          onSubmit={submit}
          noValidate
          className="flex-1 overflow-y-auto px-6 py-5"
        >
          {initial ? (
            <ComponentForm
              values={values}
              onChange={change}
              errors={errors}
              showDraftNote={Boolean(slug) && !detailsKnown}
            />
          ) : (
            <FormSkeleton label={t.loadingDetails} />
          )}
        </form>
        <div className="flex flex-col gap-3 border-t border-border/60 px-6 py-4">
          {failure ? (
            <p role="alert" className="text-sm text-danger">
              {failure}
            </p>
          ) : null}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={requestClose} className="min-h-11">
              {t.cancel}
            </Button>
            <Button
              type="submit"
              form={`${titleId}-form`}
              loading={saving}
              disabled={!initial}
              className="min-h-11"
            >
              {slug ? t.save : t.createSubmit}
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
