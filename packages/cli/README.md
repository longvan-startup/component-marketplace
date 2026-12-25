# luva-ui

Thin CLI wrapper delegating Luva UI component installs to `npx shadcn@latest add`.

## Usage

```bash
# Free component (latest)
npx luva-ui add stone-skip

# Pinned version
npx luva-ui add stacked-bars@1.0.0

# Pro component (requires LUVA_TOKEN)
export LUVA_TOKEN="<your-personal-access-token>"
npx luva-ui add @luva/glass-bubble

# Local / staging API
npx luva-ui add stone-skip --registry-url http://localhost:4000
```

When installing Pro components, `luva-ui` merges the `@luva` registry entry into `components.json` using the `${LUVA_TOKEN}` placeholder. It never writes raw token values to disk or logs.
