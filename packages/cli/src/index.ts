#!/usr/bin/env node
import { CliUsageError, parseCliArgs } from './args.js'
import { HELP_TEXT } from './help.js'
import { runInitCommand } from './init.js'
import { runLoginCommand, runLogoutCommand } from './login.js'
import { runAddCommand } from './runner.js'

const CLI_VERSION = '0.2.0'

async function main(argv: readonly string[]): Promise<number> {
  try {
    const cmd = parseCliArgs(argv, process.env)
    if (cmd.kind === 'help') {
      console.log(HELP_TEXT)
      return 0
    }
    if (cmd.kind === 'version') {
      console.log(CLI_VERSION)
      return 0
    }
    if (cmd.kind === 'init') {
      return runInitCommand(cmd)
    }
    if (cmd.kind === 'login') {
      return await runLoginCommand(cmd)
    }
    if (cmd.kind === 'logout') {
      return runLogoutCommand(cmd)
    }
    return runAddCommand(cmd)
  } catch (error) {
    if (error instanceof CliUsageError) {
      console.error(`Error: ${error.message}`)
      return 2
    }
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`)
    return 1
  }
}

// This file is only ever run, never imported. Do not guard on `process.argv[1]`:
// npm and npx start it through a symlink, so that path never matches this module.
process.exitCode = await main(process.argv.slice(2))
