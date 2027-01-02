# HARNESS.md — Bản đồ Harness A → Z & Cách mở rộng

Tài liệu sống mô tả toàn bộ lớp ràng buộc kỹ thuật của `component-marketplace`, chắt lọc thực dụng từ [`PickleBoxer/pstack`](https://github.com/PickleBoxer/pstack) và [`mattpocock/skills`](https://github.com/mattpocock/skills).

> Nguyên tắc gốc (**`writing-for-agents`** + **`encode-lessons-in-structure`**): giữ `AGENTS.md` ngắn gọn làm bảng định tuyến; mọi quy tắc kiểm chứng được phải nằm trong script/gate/test, không nhồi văn xuôi vào prompt.

---

## 1. Bản đồ Harness A → Z

| Tầng                               | Phạm vi                                         | Cơ chế hiện có                                                                                                                                                                                                      | Nguồn / Lệnh                                                                               |
| ---------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **0. Outer loop (Product & Spec)** | Phạm vi nghiệp vụ, acceptance criteria          | Issue GitHub có DoD + `docs/PRODUCT.md` + `docs/rfcs/`                                                                                                                                                              | Đối chiếu từng AC với code/test trước khi đóng                                             |
| **1. Agent Routing & Safety**      | Quy tắc cấm, chọn skill, giữ context gọn        | `AGENTS.md` root + `AGENTS.md` từng domain + `.agents/skills/`                                                                                                                                                      | Chỉ nạp đúng domain & skill cần thiết (_guard context_)                                    |
| **2. Blast Radius & Design**       | Đổi shared contract / schema / infra            | Kiểm tra caller ở `api`, `web`, `mobile`, `cli` trước khi sửa                                                                                                                                                       | `bun run boundary`                                                                         |
| **3. Inner Loop (Local)**          | Format, lint, clone, rules, build, unit test    | `lefthook` pre-commit + `scripts/preflight.sh` (~17–30s)                                                                                                                                                            | `bun run preflight`                                                                        |
| **4. Structural Guards**           | Chặn bug lặp lại bằng code                      | `scripts/verify-repo-rules.ts` (`api-bundle-format`, `api-dist-esm-safe`, `db-migration-whens-sync`, `.env` check, CORS wildcard) + `scripts/verify-registry-diversity.ts` + `scripts/verify-registry-contracts.ts` | `bun run verify:rules`                                                                     |
| **5. Static Quality & Security**   | Dependency CVE, dead code, duplication, types   | `audit-policy.ts`, `biome`, `jscpd` (<3%), `knip` (report-only), `tsc` (kể cả API tests)                                                                                                                            | `bun run audit:policy`, `bun run duplication`, `bun run typecheck`                         |
| **6. Data & Integration**          | Migration Drizzle bất biến, Postgres/Redis thật | `migration-journal.test.ts` + CI services (`postgres:17-alpine`, `redis:7.4-alpine`)                                                                                                                                | `bun run test:integration` (khi có `TEST_DATABASE_URL`)                                    |
| **7. Delivery & CI/CD**            | Container, runtime smoke, khóa nhánh `main`     | `.github/workflows/ci.yml` (`Lint / Typecheck / Test / Build`, `Docker build & runtime smoke`) + ruleset `protect-main`                                                                                             | `bun run verify --docker`                                                                  |
| **8. Production & Ops**            | Deploy, migration prod, health probes           | `/health`, `/health/db` (phát hiện migration pending), Redis fail-open, `.github/workflows/db-migrate.yml`                                                                                                          | Tự chạy `db:migrate` khi merge `packages/db/drizzle/**` (cần secret `DATABASE_URL_DIRECT`) |

**Phiên Claude Code trên cloud:** hook SessionStart `.claude/hooks/session-start.sh` cài đúng Bun trong `.bun-version`, thư viện, git hook, và bật Postgres + Redis riêng cho test (đặt `TEST_DATABASE_URL`, `TEST_REDIS_URL`). Script không làm gì trên máy cá nhân. Nếu phiên thiếu `node_modules` hoặc git hook, chạy tay `CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh` rồi export các biến được in ra. Postgres trong image cloud có thể khác bản 17 của CI, nên CI vẫn là kết quả quyết định.

**URL database production:** chỉ lưu `DATABASE_URL_DIRECT` và `PROD_DATABASE_URL` trong **Environment secrets** của environment `production`, không bao giờ trong Environment variables (GitHub hiện dạng chữ thường) hay repository secrets. `API_HEALTH_DB_URL` là địa chỉ công khai nên để ở Environment variables. `DB Migrate` dừng sớm khi URL sai scheme hoặc chứa `-pooler`. Sau khi migrate nó so journal trong database với repo (`scripts/check-migrations.ts`), vì `/health/db` lúc đó còn chạy code của bản release trước nên không biết migration mới. Cách đọc lỗi nằm ở [`DEPLOYMENT.md`](DEPLOYMENT.md).

---

## 2. Nguyên tắc thực thi chắt lọc (`pstack` + `mattpocock/skills`)

- **`blast-radius`:** Trước khi đụng `packages/shared`, `packages/db`, CORS, hoặc `compose.yaml`, xác định mọi caller hạ lưu.
- **`sequence-verifiable-units`:** Chia thay đổi lớn thành lát cắt kiểm chứng độc lập (schema/contract → API → web/CLI), mỗi PR có bằng chứng gate rõ ràng.
- **`make-operations-idempotent`:** Migration, seed, cron, endpoint `PUT`/`DELETE`, và CLI ghi config (`components.json`) phải an toàn khi chạy lại nhiều lần.
- **`diagnosing-bugs` → `retro`:** Tái hiện lỗi deterministic → khoanh đúng tầng → sửa nguyên nhân gốc → viết test hồi quy trước khi đóng. Các bước: `.agents/skills/diagnosing-bugs/SKILL.md`.
- **`code-review`:** Review tách hai trục, đúng chuẩn repo và đúng yêu cầu của issue, không gộp thành một danh sách. Các bước: `.agents/skills/autoreview/SKILL.md`.
- **`encode-lessons-in-structure`:** Nếu một lỗi có thể tái diễn ở PR sau, thêm rule mới vào `scripts/verify-repo-rules.ts` thay vì chỉ nhắc lại bằng lời.
- **`prove-it-works`:** Không đánh dấu **PASS** nếu chưa chạy lệnh thật; thiếu env/Docker local thì ghi rõ **UNVERIFIED** kèm lý do.

---

## 3. Quy trình mở rộng Harness (khi project scale)

1. **Thêm workspace mới** (ví dụ `packages/cli` sau PR #493):
   - Tạo `<workspace>/AGENTS.md` ngắn gọn (giới hạn domain, không nới rule root).
   - Cập nhật bảng Domain trong `AGENTS.md` và `scripts/check-boundaries.mjs` (nếu có allowlist import mới).
   - Đưa `typecheck` / `build` / `test` của workspace đó vào `scripts/preflight.sh` và `.github/workflows/ci.yml`.
2. **Thêm structural rule mới sau sự cố / PR post-mortem:**
   - Viết check nhỏ, deterministic, exit non-zero trong `scripts/verify-repo-rules.ts`.
   - Thêm unit test (1 case pass + 1 case fail) vào `scripts/verify-repo-rules.test.ts`.
   - Không mở thêm doc dài khi 1 rule tự chạy đã đủ chặn lỗi.
3. **Nâng cấp kiểm thử hạ tầng (khi có VPS / S3 / Redis prod):**
   - Nối smoke check sau deploy vào bước 8 (kiểm tra `/health`, `/health/db`, Redis connectivity, S3 presign).
   - Bổ sung cron/alert kiểm tra drift giữa feature map thật và docs (theo mẫu `maintain-verification-skill` của `pstack`).
4. **Quy tắc PR & merge bởi AI:**
   - AI được phép tạo, sửa, comment, đổi base, và merge PR **chỉ khi user yêu cầu rõ ràng** và required CI checks đã xanh.
   - Luôn giữ nguyên `protect-main`, không dùng `--no-verify`, không push trực tiếp vào `main`.
