import {
  COMMON_CONTRACT_RULE_IDS,
  COMMON_CONTRACT_RULES,
  type ComponentContract,
  type ContractRisk,
  componentContractSchema,
} from '@marketplace/registry'

export type ContractRuleResult = {
  rule: string
  ok: boolean
  message: string
}

const TEST_TITLE_RE = /\b(?:test|it)\(\s*(['"`])((?:[A-Z]{2,6}|C)-\d{2})\b/g
const DISABLED_SUITE_RE = /\bdescribe\.(?:skip|todo)\b/

/** Rule ids that a runnable test names first in its title. Skipped and commented tests don't count. */
export function collectTestedRuleIds(testSources: readonly string[]): Set<string> {
  const ids = new Set<string>()
  for (const source of testSources) {
    if (DISABLED_SUITE_RE.test(source)) continue
    const code = source.replace(/^\s*\/\*[\s\S]*?\*\//gm, '').replace(/^\s*\/\/.*$/gm, '')
    for (const match of code.matchAll(TEST_TITLE_RE)) if (match[2]) ids.add(match[2])
  }
  return ids
}

/** Common and component rules this contract has to prove, minus approved exceptions. */
export function requiredRuleIds(contract: ComponentContract): string[] {
  const excepted = new Set<string>(
    'exceptions' in contract ? contract.exceptions.map((entry) => entry.rule) : [],
  )
  const common = COMMON_CONTRACT_RULE_IDS.filter((id) => {
    const risks: readonly ContractRisk[] = COMMON_CONTRACT_RULES[id].risks
    return risks.includes(contract.risk) && !excepted.has(id)
  })
  return [...common, ...contract.rules.map((rule) => rule.id)]
}

function declaresProp(source: string, name: string): boolean {
  return new RegExp(`\\b${name}\\??\\s*:`).test(source)
}

export function checkComponentContract(
  slug: string,
  rawMeta: unknown,
  source: string,
  testSources: readonly string[],
): ContractRuleResult {
  const rule = `contract:${slug}`
  const raw = (rawMeta as { contract?: unknown } | null)?.contract
  if (raw === undefined) {
    return {
      rule,
      ok: false,
      message: `"${slug}/meta.json" has no "contract" block. See "Logic contract" in packages/registry/AGENTS.md.`,
    }
  }
  const parsed = componentContractSchema.safeParse(raw)
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'contract'}: ${issue.message}`)
      .join('; ')
    return { rule, ok: false, message: `Invalid contract in "${slug}/meta.json": ${detail}.` }
  }
  const contract = parsed.data
  const names = [
    ...contract.inputs.map((input) => input.name),
    ...('events' in contract ? contract.events.map((event) => event.name) : []),
  ]
  const unknown = names.filter((name) => !declaresProp(source, name))
  if (unknown.length > 0) {
    return {
      rule,
      ok: false,
      message: `"${slug}" contract names props missing from its source: ${unknown.join(', ')}.`,
    }
  }
  const required = requiredRuleIds(contract)
  const tested = collectTestedRuleIds(testSources)
  const untested = required.filter((id) => !tested.has(id))
  if (untested.length > 0) {
    return {
      rule,
      ok: false,
      message: `"${slug}" has rules without a test: ${untested.join(', ')}. Start a test title with the rule id.`,
    }
  }
  return {
    rule,
    ok: true,
    message: `"${slug}" (${contract.risk}) proves ${required.length} rules.`,
  }
}
