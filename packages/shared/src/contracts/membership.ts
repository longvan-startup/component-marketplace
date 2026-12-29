/**
 * contracts/membership.ts — public API contract for Free/Pro membership
 * (issue #203, RFC-02). Source of truth for BOTH sides (Văn ↔ Long).
 *
 * Additive only. Legacy price fields on `componentSchema` stay untouched.
 */

import { z } from 'zod'

/* ------------------------------------------------------------------ */
/* Enums                                                              */
/* ------------------------------------------------------------------ */

export const membershipPlanSchema = z.enum(['pro'])
export const membershipBillingIntervalSchema = z.enum(['month', 'year'])
export const membershipStatusSchema = z.enum(['active', 'canceled', 'expired'])

/* ------------------------------------------------------------------ */
/* Entities                                                           */
/* ------------------------------------------------------------------ */

export const membershipSchema = z.object({
  plan: z.enum(['free', 'pro']),
  status: membershipStatusSchema.optional(),
  currentPeriodEnd: z.string().datetime().nullable().optional(),
  provider: z.string().optional(),
})

export const planSchema = z.object({
  id: membershipPlanSchema,
  name: z.string().min(1),
  intervals: z.array(membershipBillingIntervalSchema).min(1),
  features: z.array(z.string().min(1)),
})

export const plansResponseSchema = z.object({
  plans: z.array(planSchema),
})

/* ------------------------------------------------------------------ */
/* Requests & responses                                               */
/* ------------------------------------------------------------------ */

export const checkoutRequestSchema = z.object({
  plan: membershipPlanSchema.default('pro'),
  interval: membershipBillingIntervalSchema.default('month'),
  provider: z.literal('mock').default('mock'),
})

export const checkoutResponseSchema = z.object({
  status: z.literal('active'),
  currentPeriodEnd: z.string().datetime(),
})

export const cancelResponseSchema = z.object({
  status: z.literal('canceled'),
  currentPeriodEnd: z.string().datetime(),
})

/* ------------------------------------------------------------------ */
/* History (issue #505)                                               */
/* ------------------------------------------------------------------ */

/** One subscription period. Never carries `providerRef` or any payment token. */
export const membershipHistoryItemSchema = z.object({
  plan: membershipPlanSchema,
  interval: membershipBillingIntervalSchema,
  status: membershipStatusSchema,
  currentPeriodStart: z.string().datetime(),
  currentPeriodEnd: z.string().datetime(),
  createdAt: z.string().datetime(),
})

/** `GET /me/membership/history`, newest first. */
export const membershipHistoryResponseSchema = z.object({
  items: z.array(membershipHistoryItemSchema),
})

export type MembershipHistoryItem = z.infer<typeof membershipHistoryItemSchema>
export type MembershipHistoryResponse = z.infer<typeof membershipHistoryResponseSchema>
export type MembershipPlan = z.infer<typeof membershipPlanSchema>
export type MembershipBillingInterval = z.infer<typeof membershipBillingIntervalSchema>
export type MembershipStatus = z.infer<typeof membershipStatusSchema>
export type Membership = z.infer<typeof membershipSchema>
export type Plan = z.infer<typeof planSchema>
export type PlansResponse = z.infer<typeof plansResponseSchema>
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>
export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>
export type CancelResponse = z.infer<typeof cancelResponseSchema>
