# luva-ui

Thin CLI wrapper delegating Luva UI component installs to `npx shadcn@latest add`.

## Usage

```bash
# Set up the @luva registry in your project (safe to run again)
npx luva-ui init

# Free component (latest)
npx luva-ui add stone-skip

# Pinned version
npx luva-ui add stacked-bars@1.0.0

# Pro component (sign in once via browser Device Flow)
npx luva-ui login
npx luva-ui add @luva/glass-bubble

# Or use a personal access token: in .env.local, .env or the environment (e.g., CI)
export LUVA_TOKEN="<your-personal-access-token>"
npx luva-ui add @luva/glass-bubble

# Remove saved credentials
npx luva-ui logout

# Local / staging API
npx luva-ui add stone-skip --registry-url http://localhost:4000
```

Run `npx shadcn@latest init` in your project first. `luva-ui init` and Pro installs stop without a `components.json`.

## When a token is needed

| Command                              | Token   |
| ------------------------------------ | ------- |
| `npx luva-ui add <slug>`             | No      |
| `npx luva-ui add @luva/<slug>` (Pro) | Yes     |
| `npx shadcn add @luva/<slug>`        | Yes[^1] |
| `npx shadcn list @luva`              | Yes[^1] |

[^1]: The `@luva` entry sends `${LUVA_TOKEN}`, so `shadcn` asks for it even for Free components.

Create a token on the Security page of your account and keep it in `.env.local`, which git should ignore. `luva-ui` takes the token from the environment, then `.env.local`, then `.env`, then the saved `login`.

When installing Pro components, `luva-ui` merges the `@luva` registry entry into `components.json` using the `${LUVA_TOKEN}` placeholder. It never writes raw token values to disk or logs.
