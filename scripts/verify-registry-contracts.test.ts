import { afterAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { componentContractSchema } from '@marketplace/registry'
import { checkComponentContract, collectTestedRuleIds } from './registry-contract-rules'
import { runRegistryContractChecks } from './verify-registry-contracts'

const qrContract = {
  job: 'Create a VietQR code for the right account and amount',
  risk: 'money',
  truth: 'server',
  inputs: [{ name: 'bankBin', required: true, onInvalid: 'error' }],
  states: ['editing', 'waiting', 'paid', 'error'],
  events: [{ name: 'onRequest', when: 'The buyer asks for a code' }],
  rules: [{ id: 'QR-01', must: 'An unknown bank shows an error and no QR code' }],
  standards: [{ name: 'Example standard', url: 'https://example.com/spec' }],
}
const visualContract = { job: 'Animate a hero background', risk: 'visual', inputs: [] }
const knobContract = {
  job: 'Let the user pick a value by turning',
  risk: 'data',
  truth: 'component',
  inputs: [{ name: 'value', required: false, onInvalid: 'clamp' }],
  states: ['idle', 'dragging'],
  events: [{ name: 'onChange', when: 'The value changes' }],
  rules: [{ id: 'KN-01', must: 'The reported value equals the value on screen' }],
}
const source = 'interface Props { bankBin: string; onRequest?: () => void }'
const knobSource = 'interface Props { value?: number; onChange?: (v: number) => void }'
const titles = (...ids: string[]) => ids.map((id) => `test('${id} works', () => {})`).join('\n')
const allQrTests = titles('C-01', 'C-02', 'C-03', 'C-04', 'QR-01')
const accepts = (contract: unknown) => componentContractSchema.safeParse(contract).success

describe('component contract schema', () => {
  test('accepts a full money contract and a short visual one', () => {
    expect(accepts(qrContract)).toBe(true)
    expect(accepts(visualContract)).toBe(true)
  })

  test('money and auth contracts cannot weaken the critical fields', () => {
    expect(accepts({ ...qrContract, truth: 'component' })).toBe(false)
    expect(accepts({ ...qrContract, standards: [] })).toBe(false)
    expect(accepts({ ...qrContract, states: ['editing', 'paid'] })).toBe(false)
    expect(
      accepts({ ...qrContract, inputs: [{ ...qrContract.inputs[0], onInvalid: 'ignore' }] }),
    ).toBe(false)
    expect(
      accepts({
        ...qrContract,
        exceptions: [{ rule: 'C-02', reason: 'We would like to skip this rule' }],
      }),
    ).toBe(false)
  })

  test('rejects unknown fields, duplicate ids and ids that look like common rules', () => {
    expect(accepts({ ...qrContract, colour: 'green' })).toBe(false)
    expect(accepts({ ...qrContract, rules: [qrContract.rules[0], qrContract.rules[0]] })).toBe(
      false,
    )
    expect(accepts({ ...qrContract, rules: [{ ...qrContract.rules[0], id: 'C-01' }] })).toBe(false)
  })
})

describe('checkComponentContract', () => {
  test('passes only when every common and component rule has a test', () => {
    expect(checkComponentContract('qr', { contract: qrContract }, source, [allQrTests]).ok).toBe(
      true,
    )
    const missing = checkComponentContract('qr', { contract: qrContract }, source, [
      titles('C-01', 'C-02', 'C-03', 'QR-01'),
    ])
    expect(missing.ok).toBe(false)
    expect(missing.message).toContain('C-04')
    expect(missing.message).not.toContain('QR-01')
  })

  test('reports a missing contract and props that the source does not have', () => {
    expect(checkComponentContract('qr', {}, source, []).ok).toBe(false)
    expect(checkComponentContract('qr', null, source, []).ok).toBe(false)
    const stale = checkComponentContract('qr', { contract: qrContract }, 'bankBin: string', [
      allQrTests,
    ])
    expect(stale.message).toContain('onRequest')
  })

  test('an explained exception lifts one common rule outside money and auth', () => {
    const tests = [titles('C-01', 'KN-01')]
    const check = (contract: unknown) =>
      checkComponentContract('knob', { contract }, knobSource, tests).ok
    expect(check(knobContract)).toBe(false)
    expect(
      check({
        ...knobContract,
        exceptions: [{ rule: 'C-03', reason: 'The knob has no demo buttons or demo data' }],
      }),
    ).toBe(true)
  })

  test('visual components need no tests', () => {
    expect(checkComponentContract('bg', { contract: visualContract }, '', []).ok).toBe(true)
  })

  test('skipped and commented tests do not prove a rule', () => {
    const ids = collectTestedRuleIds([
      "test.skip('QR-01 a', () => {})\n// test('QR-02 b')\n/* test('QR-03 c') */\nit('QR-04 d', f)",
      "describe.skip('x', () => { test('QR-05 e', f) })",
    ])
    expect([...ids]).toEqual(['QR-04'])
  })
})

describe('runRegistryContractChecks', () => {
  const root = mkdtempSync(join(tmpdir(), 'contracts-'))
  afterAll(() => rmSync(root, { recursive: true, force: true }))
  const dir = join(root, 'packages/registry/src/demo')
  mkdirSync(dir, { recursive: true })
  const item = {
    slug: 'demo',
    name: 'Demo',
    category: 'tool',
    accessTier: 'free',
    latestVersion: '1.0.0',
    entry: 'demo.tsx',
    exportName: 'Demo',
  }
  writeFileSync(join(root, 'packages/registry/registry.json'), JSON.stringify([item]))
  const failures = (pending: string[]) =>
    runRegistryContractChecks(root, new Set(pending)).filter((result) => !result.ok)

  test('blocks a new component without a contract but not a pending one', () => {
    writeFileSync(join(dir, 'meta.json'), '{}')
    expect(failures([])).toHaveLength(1)
    expect(failures(['demo'])).toHaveLength(0)
  })

  test('a component with a contract must leave the pending list', () => {
    writeFileSync(join(dir, 'meta.json'), JSON.stringify({ contract: visualContract }))
    expect(failures([])).toHaveLength(0)
    expect(failures(['demo'])[0]?.rule).toBe('contract-pending:demo')
  })

  test('the repository passes', () => {
    expect(runRegistryContractChecks().filter((result) => !result.ok)).toEqual([])
  })
})
