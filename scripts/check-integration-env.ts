#!/usr/bin/env bun
import { checkIntegrationEnv } from './verify-repo-rules'

const result = checkIntegrationEnv(process.env)
console.log(`${result.ok ? 'PASS' : 'FAIL'}: [${result.rule}] ${result.message}`)
if (!result.ok) process.exit(1)
