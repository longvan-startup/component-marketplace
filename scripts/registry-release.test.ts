import { describe, expect, test } from 'bun:test'
import {
  assertDeclaredDependencies,
  isPackagedReleaseFile,
  rewriteSharedImports,
  sha256Hex,
  toLf,
} from './registry-release'

describe('registry-release helpers', () => {
  test('toLf normalizes CRLF without altering LF', () => {
    expect(toLf('a\r\nb\r\n')).toBe('a\nb\n')
    expect(sha256Hex(toLf('a\r\nb'))).toBe(sha256Hex('a\nb'))
  })

  test('rewriteSharedImports rewrites ../_shared/* when declared in registryDependencies', () => {
    const input = "import { createFrameLoop } from '../_shared/frame-loop'\n"
    expect(rewriteSharedImports(input, ['@luva/frame-loop'])).toBe(
      "import { createFrameLoop } from '@/lib/luva/frame-loop'\n",
    )
    expect(() => rewriteSharedImports(input, [])).toThrow('Missing registryDependency')
  })

  test('assertDeclaredDependencies allows builtins and declared packages, rejects undeclared', () => {
    const valid = [
      "import { useState } from 'react'",
      "import { gsap } from 'gsap'",
      "import { helper } from './helper'",
    ].join('\n')
    expect(() => assertDeclaredDependencies(valid, ['gsap'], 'demo.tsx')).not.toThrow()
    expect(() => assertDeclaredDependencies(valid, [], 'demo.tsx')).toThrow(
      'Undeclared dependency "gsap"',
    )
  })

  test('isPackagedReleaseFile excludes meta.json and test files', () => {
    expect(isPackagedReleaseFile('demo.tsx')).toBe(true)
    expect(isPackagedReleaseFile('demo.css')).toBe(true)
    expect(isPackagedReleaseFile('meta.json')).toBe(false)
    expect(isPackagedReleaseFile('demo.test.ts')).toBe(false)
    expect(isPackagedReleaseFile('demo.test.tsx')).toBe(false)
  })
})
