/**
 * contracts/realtime.ts — WebSocket commands and events for Live Chat (RFC-01, #430).
 *
 * Reconnect strategy: `resume` with `afterSeq` replays only NEW messages
 * (`seq > afterSeq`). It does NOT replay deletions from a separate event log in
 * v1 — clients MUST refetch visible messages via `GET /chat/channels/:id/messages`
 * after reconnecting to reconcile `isDeleted` tombstones.
 */

import { z } from 'zod'
import { chatMessageSchema, chatSeqSchema } from './chat'

export const realtimeSubscribeCommandSchema = z.object({
  type: z.literal('subscribe'),
  channelId: z.uuid(),
})

export const realtimeUnsubscribeCommandSchema = z.object({
  type: z.literal('unsubscribe'),
  channelId: z.uuid(),
})

export const realtimeResumeCommandSchema = z.object({
  type: z.literal('resume'),
  channelId: z.uuid(),
  /** Decimal BIGINT string; server emits messages with `seq > afterSeq`. */
  afterSeq: chatSeqSchema,
})

export const realtimeCommandSchema = z.discriminatedUnion('type', [
  realtimeSubscribeCommandSchema,
  realtimeUnsubscribeCommandSchema,
  realtimeResumeCommandSchema,
])

export const realtimeMessageCreatedEventSchema = z.object({
  type: z.literal('message.created'),
  channelId: z.uuid(),
  message: chatMessageSchema,
})

export const realtimeMessageDeletedEventSchema = z.object({
  type: z.literal('message.deleted'),
  channelId: z.uuid(),
  messageId: z.uuid(),
  seq: chatSeqSchema,
})

export const realtimeErrorEventSchema = z.object({
  type: z.literal('error'),
  code: z.string().regex(/^[A-Z0-9_]+$/),
  message: z.string().min(1),
})

export const realtimeEventSchema = z.discriminatedUnion('type', [
  realtimeMessageCreatedEventSchema,
  realtimeMessageDeletedEventSchema,
  realtimeErrorEventSchema,
])

export type RealtimeCommand = z.infer<typeof realtimeCommandSchema>
export type RealtimeEvent = z.infer<typeof realtimeEventSchema>
export type RealtimeMessageCreatedEvent = z.infer<typeof realtimeMessageCreatedEventSchema>
export type RealtimeMessageDeletedEvent = z.infer<typeof realtimeMessageDeletedEventSchema>
export type RealtimeErrorEvent = z.infer<typeof realtimeErrorEventSchema>
