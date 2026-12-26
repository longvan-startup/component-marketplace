/**
 * contracts/releases.ts — release notes per component version (#503).
 */

import { z } from 'zod'
import { catalogVersionSchema } from './catalog'

export const componentReleaseNoteSchema = z.object({
  version: catalogVersionSchema,
  changelog: z.string().nullable(),
  isBreaking: z.boolean(),
  createdAt: z.iso.datetime(),
})

/** `GET /components/:slug/releases` — highest version first. */
export const componentReleasesResponseSchema = z.object({
  items: z.array(componentReleaseNoteSchema),
})

/** `PATCH /admin/components/:slug/releases/:version` */
export const componentReleaseResponseSchema = z.object({
  item: componentReleaseNoteSchema,
})

/** Partial update: a missing field keeps its value, blank notes are stored as `null`. */
export const updateReleaseNoteRequestSchema = z
  .strictObject({
    changelog: z
      .string()
      .trim()
      .max(5000)
      .nullable()
      .transform((value) => value || null)
      .optional(),
    isBreaking: z.boolean().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'at least one field is required')

export type ComponentReleaseNote = z.infer<typeof componentReleaseNoteSchema>
export type ComponentReleasesResponse = z.infer<typeof componentReleasesResponseSchema>
export type ComponentReleaseResponse = z.infer<typeof componentReleaseResponseSchema>
export type UpdateReleaseNoteRequest = z.output<typeof updateReleaseNoteRequestSchema>
