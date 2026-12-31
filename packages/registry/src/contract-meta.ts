import { z } from 'zod'

/** What a buyer loses when the component gets its logic wrong. Drives how strict the contract is. */
export const CONTRACT_RISKS = ['money', 'auth', 'destructive', 'data', 'visual'] as const
export type ContractRisk = (typeof CONTRACT_RISKS)[number]

/**
 * Rules every component of a listed risk must prove with a test. Each states an outcome,
 * never a look, so design stays free.
 */
export const COMMON_CONTRACT_RULES = {
  'C-01': {
    must: 'Invalid input is reported or refused, never guessed or replaced with sample data.',
    risks: ['money', 'auth', 'destructive', 'data'],
  },
  'C-02': {
    must: 'Success is shown only after the consumer app confirms it.',
    risks: ['money', 'auth', 'destructive'],
  },
  'C-03': {
    must: 'Demo buttons and demo data disappear once real data or handlers are wired.',
    risks: ['money', 'auth', 'destructive', 'data'],
  },
  'C-04': {
    must: 'A pending action cannot be sent twice, and a late stale result is ignored.',
    risks: ['money', 'auth', 'destructive'],
  },
} as const satisfies Record<string, { must: string; risks: readonly ContractRisk[] }>

export type CommonContractRuleId = keyof typeof COMMON_CONTRACT_RULES
export const COMMON_CONTRACT_RULE_IDS = Object.keys(COMMON_CONTRACT_RULES) as CommonContractRuleId[]

const sentence = z.string().trim().min(10).max(240)

const contractInputSchema = z.strictObject({
  name: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
  required: z.boolean(),
  /** There is deliberately no "fallback" option: see C-01. */
  onInvalid: z.enum(['error', 'block', 'clamp', 'ignore']),
})

const contractRuleSchema = z.strictObject({
  /** Two or more letters, so a component rule can never shadow a common `C-` rule. */
  id: z.string().regex(/^[A-Z]{2,6}-\d{2}$/),
  must: sentence,
})

const contractExceptionSchema = z.strictObject({
  rule: z.enum(COMMON_CONTRACT_RULE_IDS),
  reason: z.string().trim().min(20).max(300),
})

const base = {
  job: sentence,
  inputs: z.array(contractInputSchema),
  demoOnly: z.array(z.string().min(1)).default([]),
}

const behaviour = {
  ...base,
  inputs: z.array(contractInputSchema).min(1),
  states: z.array(z.string().regex(/^[a-z][a-z-]*$/)).min(2),
  events: z
    .array(z.strictObject({ name: z.string().regex(/^on[A-Z][A-Za-z]*$/), when: sentence }))
    .min(1),
  rules: z.array(contractRuleSchema).min(1),
}

const standards = z.array(
  z.strictObject({ name: z.string().min(2), url: z.url({ protocol: /^https$/ }) }),
)

const criticalContractSchema = z.strictObject({
  ...behaviour,
  risk: z.enum(['money', 'auth']),
  /** Only the buyer's server can say that money arrived or that a code is right. */
  truth: z.literal('server'),
  standards: standards.min(1),
})

const interactiveContractSchema = z.strictObject({
  ...behaviour,
  risk: z.enum(['destructive', 'data']),
  /** Who decides the outcome: the buyer's server, the consumer app, or the component itself. */
  truth: z.enum(['server', 'app', 'component']),
  standards: standards.default([]),
  exceptions: z.array(contractExceptionSchema).default([]),
})

const visualContractSchema = z.strictObject({
  ...base,
  risk: z.literal('visual'),
  rules: z.array(contractRuleSchema).default([]),
})

/** Logic contract stored as `contract` in `packages/registry/src/<slug>/meta.json`. */
export const componentContractSchema = z
  .discriminatedUnion('risk', [
    criticalContractSchema,
    interactiveContractSchema,
    visualContractSchema,
  ])
  .superRefine((contract, ctx) => {
    const ids = contract.rules.map((rule) => rule.id)
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['rules'], message: 'Rule ids must be unique' })
    }
    if (contract.risk !== 'money' && contract.risk !== 'auth') return
    if (!contract.states.includes('error')) {
      ctx.addIssue({ code: 'custom', path: ['states'], message: 'Must include "error"' })
    }
    for (const [index, input] of contract.inputs.entries()) {
      if (input.required && input.onInvalid !== 'error' && input.onInvalid !== 'block') {
        ctx.addIssue({
          code: 'custom',
          path: ['inputs', index, 'onInvalid'],
          message: 'A required input must use "error" or "block"',
        })
      }
    }
  })

export type ComponentContract = z.infer<typeof componentContractSchema>
