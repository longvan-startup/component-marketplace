<div align="center">

<img src="apps/web/app/icon.svg" alt="" width="56" height="56" />

# Luva UI

Interactive React components you install as source code.

[Website](https://luva-ui.vercel.app) · [Components](https://luva-ui.vercel.app/components) · [Guides](https://luva-ui.vercel.app/guides) · [Pricing](https://luva-ui.vercel.app/pricing) · [Community](https://luva-ui.vercel.app/community)

[![CI](https://github.com/longvan-startup/component-marketplace/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/longvan-startup/component-marketplace/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/luva-ui?label=luva-ui&color=7c3aed)](https://www.npmjs.com/package/luva-ui)

<a href="https://luva-ui.vercel.app/components"><img src="docs/assets/readme-cover.webp" alt="Eight Luva UI components: Image Accordion, 3D Sand Earth Globe, Market Candle Chart, Stone Skip, Studio EQ Mixer, Stacked Bars, Glass Bubble and Rotary Detent Knob" /></a>

</div>

## Overview

Luva UI is a marketplace of React components, animations and interface tools. Try a component live on the website, then install it with one command. The source files are copied into your project, so you can read and change every line.

- **Your code.** Components land in your repository as TypeScript and CSS.
- **Works with shadcn.** Luva is a shadcn-compatible registry, so the `shadcn` CLI can install from it directly.
- **Versioned releases.** Pin a version, or install the latest one.
- **In your language.** The website and the app are in English and Vietnamese, light and dark.
- **Ready for AI agents.** The catalog is published at [`/llms.txt`](https://luva-ui.vercel.app/llms.txt), with a Markdown page for each component.

## Quick start

You need a React project with `shadcn` set up. If it has no `components.json` yet, run:

```bash
npx shadcn@latest init
```

Install a Free component:

```bash
npx luva-ui add image-accordion
```

To pin a version, add it to the name:

```bash
npx luva-ui add stacked-bars@1.0.0
```

You can also skip the Luva CLI and use `shadcn` alone:

```bash
npx shadcn@latest add https://luva-ui.vercel.app/api/r/image-accordion.json
```

### Pro components

Pro components need an active Pro membership and a personal access token. Create the token on your [Security page](https://luva-ui.vercel.app/account/security), then run:

```bash
export LUVA_TOKEN="<your-token>"
npx luva-ui add @luva/glass-bubble
```

Treat the token like a password and keep it out of git. All commands and options are in the [CLI reference](packages/cli/README.md).

## Free and Pro

|                                | Free | Pro |
| ------------------------------ | :--: | :-: |
| Live preview of all components |  ✓   |  ✓  |
| Install Free components        |  ✓   |  ✓  |
| Install Pro components         |      |  ✓  |
| New releases of Pro components |      |  ✓  |

Code you have installed stays in your project and keeps working after a membership ends. See [Pricing](https://luva-ui.vercel.app/pricing).

## Community

Every component has its own group in the [community](https://luva-ui.vercel.app/community), with questions, showcases, ideas and a live chat. Anyone can read. Sign in to post.

<a href="https://luva-ui.vercel.app/community"><img src="docs/assets/readme-community.webp" alt="The Luva UI community feed with pictures on posts and a bar of seven reactions" /></a>

- Add up to four pictures to a post, a reply or a chat message.
- React with one of seven emoji.
- Mark the reply that solved your question.

## Mobile app

Browse components, try them by touch and follow the community from your phone. The app is built with React Native and is not in the app stores yet.

<img src="docs/assets/readme-app.webp" alt="Three screens of the Luva UI app: home, the component list and the Stone Skip preview" />

To try it, install [Expo Go](https://expo.dev/go) on your phone, set up the repository as in [Development](#development), then run this and scan the QR code:

```bash
EXPO_PUBLIC_API_URL=https://luva-ui.vercel.app/api bun run dev:mobile
```

## Development

This repository holds the whole platform: the website, the API, the component registry and the CLI.

| Path                | What it is                                        |
| ------------------- | ------------------------------------------------- |
| `apps/web`          | Marketplace website (Next.js, Tailwind CSS)       |
| `apps/admin`        | Admin site (Next.js)                              |
| `apps/api`          | API and registry endpoints (Bun, Express)         |
| `apps/mobile`       | Mobile app (Expo)                                 |
| `packages/registry` | Component source                                  |
| `packages/cli`      | `luva-ui` command line tool                       |
| `packages/db`       | Database schema and migrations (Drizzle ORM)      |
| `packages/shared`   | API contracts shared by all apps (Zod)            |
| `packages/web-kit`  | UI, theme and session code shared by the web apps |

Install [Bun](https://bun.sh) at the version in [`.bun-version`](.bun-version), then start the website with sample data. No database is needed.

```bash
git clone https://github.com/longvan-startup/component-marketplace.git
cd component-marketplace
bun install
bun run dev:web
```

Open <http://localhost:3000>. To run the API and database too, follow the [development guide](docs/DEVELOPMENT.md).

### Documentation

| Guide                                           | Read it to                               |
| ----------------------------------------------- | ---------------------------------------- |
| [Development](docs/DEVELOPMENT.md)              | Run the full stack locally               |
| [Contributing](CONTRIBUTING.md)                 | Create a branch, commit and pull request |
| [Engineering standards](docs/ENGINEERING.md)    | Check code rules and quality gates       |
| [Adding a component](docs/ADDING_COMPONENTS.md) | Publish a component to the registry      |
| [Deployment](docs/DEPLOYMENT.md)                | Release to production                    |
| [Database](docs/DATABASE_DIAGRAM.md)            | See the data model                       |

## Support

Report bugs and request components in [GitHub Issues](https://github.com/longvan-startup/component-marketplace/issues). For usage questions, see the [FAQ](https://luva-ui.vercel.app/faq) or ask in the [community](https://luva-ui.vercel.app/community).

## License

Free components and the `luva-ui` CLI are released under the [MIT License](packages/cli/LICENSE).

Pro releases that ship with the [Luva Pro License](licenses/LUVA-PRO-LICENSE.txt) follow it: use and change the code in any project, but do not resell or share the source. Pro releases without that text stay under MIT.
