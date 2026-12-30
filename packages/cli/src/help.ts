import { DEFAULT_REGISTRY_URL, TOKEN_ENV_VAR } from './args.js'

export const HELP_TEXT = `Usage:
  luva-ui init [--registry-url <url>]
  luva-ui add <slug>[@version] [options]
  luva-ui login [--registry-url <url>]
  luva-ui logout [--registry-url <url>]

Options:
  --pro                  Install via @luva registry using \${${TOKEN_ENV_VAR}}
  --registry-url <url>   Override API base URL (default: ${DEFAULT_REGISTRY_URL})
  -y, --yes              Skip confirmation prompts in shadcn CLI
  -h, --help             Show this help message
  -v, --version          Show CLI version

Examples:
  npx luva-ui init
  npx luva-ui add stone-skip
  npx luva-ui add stacked-bars@1.0.0
  npx luva-ui add @luva/glass-bubble
`
