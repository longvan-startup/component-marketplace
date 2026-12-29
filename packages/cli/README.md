# luva-ui

Thin CLI wrapper delegating Luva UI component installs to `npx shadcn@latest add`.

## Usage

```bash
# Free component (latest)
npx luva-ui add stone-skip

# Pinned version
npx luva-ui add stacked-bars@1.0.0

# Pro component (sign in once via browser Device Flow)
npx luva-ui login
npx luva-ui add @luva/glass-bubble

# Or pass LUVA_TOKEN directly (e.g., CI)
export LUVA_TOKEN="<your-personal-access-token>"
npx luva-ui add @luva/glass-bubble

# Remove saved credentials
npx luva-ui logout

# Local / staging API
npx luva-ui add stone-skip --registry-url http://localhost:4000
```

Run `npx shadcn@latest init` in your project first. Pro installs stop without a `components.json`.

When installing Pro components, `luva-ui` merges the `@luva` registry entry into `components.json` using the `${LUVA_TOKEN}` placeholder. It never writes raw token values to disk or logs.
