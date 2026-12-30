# Phát triển trên máy local

Cách chạy web, API và database trên máy. Quy tắc code và quality gates ở [`ENGINEERING.md`](ENGINEERING.md), quy trình branch và PR ở [`CONTRIBUTING.md`](../CONTRIBUTING.md), release ở [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Chuẩn bị

- Bun đúng phiên bản trong [`.bun-version`](../.bun-version).
- Docker, nếu cần API và database thật.

```bash
bun install
cp .env.example .env   # không commit .env
```

## Chỉ chạy web

```bash
bun run dev:web        # http://localhost:3000
```

Web mặc định dùng dữ liệu mẫu (`API_MODE=mock`), không cần API hay database.

## Chạy web với API thật

1. Bật PostgreSQL và tạo dữ liệu mẫu:

   ```bash
   docker compose up -d postgres
   bun run db:migrate
   bun run db:seed
   ```

2. Trong `.env`, bật dòng `CORS_ORIGINS` và đặt `CORS_ORIGINS=http://localhost:3000`. Muốn đăng nhập thì điền thêm `BETTER_AUTH_SECRET` (ít nhất 32 ký tự).

3. Chạy API và web ở hai cửa sổ terminal:

   ```bash
   bun run dev:api      # http://localhost:4000
   ```

   ```bash
   API_MODE=live NEXT_PUBLIC_API_URL=http://localhost:4000 bun run dev:web
   ```

`dev:api` tự đọc `.env` ở root, biến đã có sẵn trong môi trường được ưu tiên. `dev:web` không đọc file đó, nên phải truyền biến như trên.

Kiểm tra API bằng `curl http://localhost:4000/health` và `curl http://localhost:4000/health/db`.

## Chạy toàn bộ bằng Docker

`BETTER_AUTH_SECRET` trong `.env` phải có giá trị, nếu không container API sẽ không khởi động.

```bash
docker compose up --build -d   # web, api, postgres, redis
bun run db:migrate             # lần đầu, hoặc khi có migration mới
docker compose ps              # các service phải là healthy
docker compose down            # thêm -v để xóa luôn dữ liệu database
```

Trong container, API tự ghép `DATABASE_URL` từ các biến `POSTGRES_*`. `DATABASE_URL` trong `.env` chỉ dành cho lệnh chạy trên máy, qua cổng `5433`.

## Các lệnh thường dùng

| Lệnh                  | Việc                                                                |
| --------------------- | ------------------------------------------------------------------- |
| `bun run dev:web`     | Web, cổng 3000                                                      |
| `bun run dev:admin`   | Trang quản trị, cổng 3001                                           |
| `bun run dev:api`     | API, cổng 4000                                                      |
| `bun run dev:mobile`  | App mobile (Expo)                                                   |
| `bun run lint:fix`    | Sửa định dạng và lint tự động                                       |
| `bun run verify`      | Mọi gate bắt buộc trước PR; thêm `--docker` khi đụng Docker         |
| `bun run db:generate` | Sinh migration từ `packages/db/src/schema.ts`, phải commit file SQL |
| `bun run db:migrate`  | Chạy migration                                                      |
| `bun run db:seed`     | Thêm dữ liệu mẫu, chạy lại không bị trùng                           |
| `bun run db:push`     | Đẩy thẳng schema vào database local, bỏ qua migration               |
| `bun run db:studio`   | Mở Drizzle Studio                                                   |

`db:seed` chỉ dành cho máy dev. Lệnh từ chối chạy khi `NODE_ENV=production` hoặc khi database không nằm trên máy.

## Dữ liệu đi thế nào

- Web không import code của API hay database. Mọi dữ liệu đi qua HTTP.
- `API_MODE` chọn nguồn catalog ở `apps/web/features/catalog/catalog-source.ts`.
- Trình duyệt gọi `NEXT_PUBLIC_API_URL`, không có thì gọi `/api` cùng domain. Server của web ưu tiên `API_URL_INTERNAL`. Code ở `packages/web-kit/src/lib/api-client.ts`.
- API và các app dùng chung contract Zod ở `packages/shared/src/contracts/`.
- Trên Vercel, API nằm ở `/api/*` cùng domain với web. Trong Docker, API nằm ở path gốc.

## Lưu ý

- `next build` có thể tự ghi đè `apps/web/tsconfig.json`, và `next dev` có thể thêm nội dung vào `apps/web/AGENTS.md`. Khôi phục các file này trước khi commit.

## Workflow phụ trợ trên GitHub

CI, chuẩn bị CD và release được mô tả ở `ENGINEERING.md` và `DEPLOYMENT.md`. Các workflow còn lại:

| Workflow                    | Việc                                                                    |
| --------------------------- | ----------------------------------------------------------------------- |
| `pr-path-summary.yml`       | Ghi nhóm file thay đổi trong PR, không chặn PR                          |
| `auto-assign-reviewers.yml` | Mời owner còn lại review                                                |
| `auto-issue.yml`            | Mở issue khi CI hoặc CD trên `main` đỏ, tự đóng khi xanh lại            |
| `auto-close-issues.yml`     | Đóng issue mà PR đã merge nhắc tới bằng `fixes`, `closes`...            |
| `auto-add-to-project.yml`   | Thêm issue vào board, xem [`KANBAN.md`](KANBAN.md)                      |
| `notion-sync.yml`           | Đồng bộ issue và PR sang Notion, xem [`NOTION_SYNC.md`](NOTION_SYNC.md) |
| `publish-cli.yml`           | Đăng CLI lên npm khi đẩy tag `cli-v*`                                   |
