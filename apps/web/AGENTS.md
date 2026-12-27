# apps/web — Frontend agent rules

You are working in the Frontend domain of component-marketplace. Repo-wide rules
live in the root `AGENTS.md` (+ `docs/ENGINEERING.md`, `CONTRIBUTING.md`); this
file adds Frontend-specific scope only. Frontend owner: @DaoDungVan.

## Scope

- READ anything in the repo. EDIT only `apps/web/**`.
- Do NOT edit `apps/api/**`, `packages/db/**`, or `packages/shared/**` to make
  your feature pass. Found a bug outside this domain? Report it in the task/PR —
  the code owner fixes it.
- Root configs (`package.json`, `bun.lock`, CI, compose): coordinate in the task
  before touching them; never edit silently.

## Boundaries (CI-enforced: `bun run boundary`)

- Never import `@marketplace/db`, `apps/api`, or backend source files. The web
  app talks to the backend ONLY through its public HTTP API
  (`NEXT_PUBLIC_API_URL`).
- Allowed internal dependencies: `@marketplace/shared` (types, validation, DTOs),
  `@marketplace/registry` and `@marketplace/web-kit` (primitives, theme, session)
  — import by package specifier, never by a relative path into `packages/`.
- Do not hand-roll request/response types that already exist in
  `@marketplace/shared`; if they are missing, ask for them there instead of
  creating a second conflicting version.

## Contracts & mocks

- Before integrating an API, the contract (types + validation) is agreed in
  `packages/shared` first. While the backend is not ready, use mock fixtures
  (e.g. `apps/web/mocks/`) that stay aligned with that contract.

## Quality gates (all required before declaring "done")

- `bun run --cwd apps/web typecheck`
- `bun run lint` (repo-wide Biome)
- `bun test` and `bun run build:web`
- Docker runtime smoke (`docker compose up -d --build`) when runtime/UI
  behavior changed.

## Project structure & data architecture (added 2026-10-24)

Feature-based layout. Group by feature and follow the size limits in
`docs/ENGINEERING.md` § "Cấu trúc thư mục và kích thước file" (200 lines per
source file, 10 source files per folder; `packages/web-kit/src/ui/` stays flat):

| Path                     | Holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/[lang]/`            | routes, layouts, pages (Server Components by default); `proxy.ts` picks the language                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `i18n/`                  | languages: `messages/` (all UI text, vi and en), `server.ts`, `client.tsx`, `config.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `@marketplace/web-kit`   | shared with other web apps, rules in `packages/web-kit/AGENTS.md`: `ui/` primitives, `styles/tokens.css` design tokens, `theme/`, `i18n/` locale and language switch, `brand/` logo, `session/` auth data and session provider, `lib/` HTTP client and GSAP                                                                                                                                                                                                                                                                                                                                                                                |
| `app/globals.css`        | site-only styles; the design tokens are in `packages/web-kit/src/styles/tokens.css`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `components/pricing/`    | pricing page only: plan cards, their Free and Pro effects and the expiry note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `components/layout/`     | site shell and sticky header; `nav/` header and search trigger, `nav/menus/` the mobile menu and the desktop account menu; `search/` Search modal popup and result list; `footer/` footer; `status/` the 404 and error pages; `splash/` first-visit app launch screen                                                                                                                                                                                                                                                                                                                                                                      |
| `components/home/`       | home page only; `hero/` hero text and backdrop, `sections/` featured card, carousel, category fan, Pro banner and Why grid, `deck/` the cards that slide over each other on phones, `cinema/` scroll manifesto, 3D video loop and sand portraits                                                                                                                                                                                                                                                                                                                                                                                           |
| `components/admin/`      | being replaced by `apps/admin` (issue #518): send changes there and only fix breakage here; the /admin area; `shell/` the icon rail, second panel (search, pages, states, category tree), slim top row, command menu (⌘K), access gate and toast; `overview/` a row of four percentage dials, component tabs and the draft review queue; `catalog/` toggleable ledger table and visual stage grid, narrowed by the address (status, category, tier); `editor/` docked inspector drawer with on-demand live runtime preview; `admin-data.tsx` shared state; `page-header.tsx` page title and pill buttons; colours in `app/admin-theme.css` |
| `components/account/`    | account page pieces; `tokens/` the personal access token card on the security page (list, create, one-time reveal, revoke); `membership/` the plan card (current plan, two-step cancel); `profile/` the /account page (hero with avatar and drifting logo marks, plan, account settings); `avatar/` the photo editor (pick or drop a photo, frame it in `crop/`, the round cropper)                                                                                                                                                                                                                                                        |
| `components/membership/` | the plan provider and `useMembership()` hook shared by the pricing buttons and the account card                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `components/docs/`       | the reading pages /guides, /faq and /legal: `doc-page.tsx` shell and numbered sections, `guide-commands.tsx` copyable shadcn commands, `faq-list.tsx` native details list                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `components/auth/`       | auth layout pieces; `forms/` auth forms and social buttons, `showcase/` the dark panel                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `components/catalog/`    | catalog card and skeleton; `gallery/` the `/components` explorer, live filters, uniform cards and stages; `demo/` live demo, popup bench and knobs; `popup/` the popup's tabs, heading, details, shadcn install command and iframe sync                                                                                                                                                                                                                                                                                                                                                                                                    |
| `components/effects/`    | decorative effects shared by more than one area (bubbles, pressable dots, sand-ripple dots, shooting stars; `use-canvas-loop.ts` runs the canvas ones)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `features/<name>/`       | feature data layer — `<name>-source.ts` = the ONLY data access point of a feature; `craft/` holds the seven standalone tactile interactive components and their runtimes                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `README.md`              | newcomer onboarding — stack versions, structure, data flow & envs, animation pattern, known gotchas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `mocks/`                 | fixtures mirroring the proposed shared contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

Data rule: pages fetch ONLY through `getCatalogSource()` /
`features/catalog/catalog-source.ts` — hydrating from `mocks/` directly, or
calling the kit's `lib/api-client` from components, is a review blocker. Data-source
mode = env `API_MODE` (`mock` default | `live`), so swapping to the HTTP
adapter is config, not a rewrite. The catalog DTO shapes mirror the contract
proposal awaiting Long's review in `packages/shared` — the moment it lands,
imports move there and the local copies are deleted.

Dependency policy: Tailwind v4 is the styling system. **GSAP is the approved
animation stack** (owner decision — installed `^3.15.0`): use it ONLY through
`@marketplace/web-kit/lib/gsap` (`useGsapScope`) inside client islands, and the entrance guide
`apps/web/README.md` § Animation. Do not add other animation stacks
(framer-motion/Motion), state stores, UX/UI kits (shadcn/ui), or Storybook
without a task that proves the use case.

## Ngôn ngữ: tiếng Việt và tiếng Anh (bắt buộc, added 2026-11-30)

Web hỗ trợ hai ngôn ngữ. Áp dụng cho **mọi** thay đổi UI, kể cả sửa nhỏ.
Issue theo dõi: #286, **luôn mở**.

- Mọi chữ hiển thị nằm trong `i18n/messages/`: nội dung, `aria-label`,
  `placeholder`, `title`, metadata, thông báo lỗi. Không viết cứng trong
  component, page hay feature, kể cả chữ tiếng Anh.
- Thêm key vào object `vi` và `en` trong cùng thay đổi. `en: typeof vi`
  nên thiếu hoặc thừa key sẽ lỗi typecheck.
- Server Component: `await getMessages()` từ `@/i18n/server`. Client
  Component: `useMessages()` từ `@/i18n/client`. Trong `loading.tsx` dùng
  Client Component.
- Hàm thuần (validation…) nhận messages qua tham số, không tự chọn ngôn ngữ.
- So sánh đường dẫn từ `usePathname()` qua `stripLocale()`. Link nội bộ giữ
  nguyên (`/pricing`), không thêm tiền tố ngôn ngữ.
- `i18n/copy-guard.test.ts` chặn chữ tiếng Việt viết cứng. Không thêm file vào
  danh sách bỏ qua để qua test. Test không bắt được chữ tiếng Anh viết cứng.
- **Cùng số dòng:** mỗi khối chữ phải chiếm số dòng bằng nhau ở tiếng Việt và
  tiếng Anh, để đổi ngôn ngữ không làm vỡ bố cục. Sửa bằng cách chỉnh độ dài
  câu, hoặc khóa bố cục (bề rộng cố định, `whitespace-nowrap`). Tiêu đề hero
  luôn 2 dòng.
- Đổi ngôn ngữ đi qua `switchLanguage()` (`@marketplace/web-kit/i18n/switch`): cập nhật tại chỗ,
  không `location.reload()`.
- Trước khi báo xong: xem cả hai ngôn ngữ, và chạy
  `bun run --cwd apps/web check:lines` khi web đang chạy (cần Chrome; phải ra
  0 khác biệt). Thêm trang mới thì thêm vào `PAGES` trong `i18n/line-parity.ts`.
- PR và commit liên quan chỉ ghi `Refs #286`. Không đặt từ khóa đóng issue
  (bot `auto-close-issues.yml`) trước số này.
- Chưa dịch (cần việc riêng): dữ liệu catalog và hướng dẫn demo trong
  `mocks/` (cần contract song ngữ ở `packages/shared`), chữ viết cứng trong
  source release của component demo.

## Shared client state (added 2026-11-15)

- When two or more client components need the same data (for example, the
  session for the desktop and mobile nav), fetch it once in a `'use client'`
  provider placed in the nearest shared parent, and expose it through a hook.
  Reference: `packages/web-kit/src/session/nav-session.tsx`.
- Do not let sibling components each call the same data source on mount.
- The hook must throw when used outside its provider. Fail loudly instead of
  returning empty data.
- State with a single consumer stays local (`useState`). Do not add a provider
  for one component.
- Exported provider and hook functions carry JSDoc with `@param`, `@returns`
  and `@throws`, matching `nav-session.tsx`.

## Runtime performance & ops (DevOps mindset)

Code only counts when it runs fast, light, and clean in production:

- **No Unicode text arrows in UI:** never put raw Unicode arrow glyphs (`→`, `←`, `↗`, `‹`, `›`) inside buttons, links, or badges — omit decorative arrows or use clean stroke SVG icons from `@marketplace/web-kit/ui/icons`.
- **Minimize network fan-out:** fetch a screen's data in the fewest requests possible. When the active slice is already loaded (e.g., `/components`), run filtering, tab switching, and live search client-side with zero page reloads and silent URL sync (`history.replaceState`).
- **Zero idle CPU/GPU burn:** every looping animation (GSAP, canvas, `<video>`) must pause when scrolled off-screen or when `document.hidden` is true — wire GSAP loops through `observeMotion()` (`@marketplace/web-kit/lib/viewport-motion`) returned from `useGsapScope` so observers and listeners clean up on unmount. Always honor `prefers-reduced-motion`.
- **Lean compositor & bundle:** avoid stacking `backdrop-blur` across repeated cards/badges, avoid `transition-all` (animate GPU properties `transform`/`opacity` or narrow property lists only), promote moving blurred layers with `will-change-transform`, `lazy()` heavy dialogs/panels, and keep static media in `public/` compressed and lazy-loaded.
- **Verify on production builds:** validate UI changes against `API_MODE=mock bun run build:web` + `next start` (not dev server alone) with zero console/runtime errors, zero mobile horizontal overflow, and clean `check:lines` parity.
- **Production iframe & mobile craft guardrails (enforced by `features/craft/craft-runtime-guard.test.ts` and `check:lines`):**
  - Never use `<form>` or `type="submit"` inside `/runtime/*` components — production `DemoBench` iframes run `sandbox="allow-scripts"` without `allow-forms`. Use `type="button"` + `onKeyDown` (`Enter`).
  - Every CSS Grid wrapper around a runtime component (`*-runtime.tsx`) must carry `min-w-0` (`w-full min-w-0`), and every flex row with code/truncated text must put `min-w-0 flex-1` on the text container so trailing buttons never clip.
  - Never trust `scrollWidth <= innerWidth` alone on mobile (`overflow-hidden` masks clipping) — check every interactive control's bounding box against viewport edges at narrow modal-iframe widths (`~312px`–`360px`).
  - For 3D card flips (`preserve-3d` + `overflow-hidden`), always pair `WebkitBackfaceVisibility: 'hidden'`, `translateZ(1px)`, and a midpoint `opacity`/`visibility` swap so iOS Safari never bleeds the mirrored back/front face through.
  - Interactive audio demos inside `DemoBench` must keep `allow="autoplay"` on the iframe, call `unlock()` on mount, attach a first-gesture fallback inside the frame for iOS, and never let the audio button mute a browser-suspended `AudioContext`.
  - Live catalog entrypoints must minimize request fan-out (1 fetch, not per-category bursts), retry transient `0`/`5xx` cold-start failures, and recover client-side if SSR/ISR degraded to `unavailable`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
