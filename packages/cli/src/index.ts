#!/usr/bin/env node
import { CliUsageError, HELP_TEXT, parseCliArgs } from './args.js'
import { runLoginCommand, runLogoutCommand } from './login.js'
import { runAddCommand } from './runner.js'

const CLI_VERSION = '0.1.0'

export async function main(argv: readonly string[]): Promise<number> {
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

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code
  })
}
