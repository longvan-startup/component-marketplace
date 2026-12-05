# VPS chạy bằng Bun (không Docker, không systemd)

Dành cho máy không có Docker và `systemd`: web, API và đường hầm Cloudflare chạy
thẳng từ một bản checkout ở `/opt/cmp`. `../compose.yaml` là hợp đồng cho máy có
Docker; thư mục này không thay nó.

| File | Việc |
|---|---|
| `supervise.sh` | Canh chừng: cái nào không chạy thì bật, mỗi 15 giây. Không đụng cái đang chạy. |
| `install.sh` | Chạy một lần trên máy đang bật tay. `--boot-hook` để tự chạy khi máy khởi động. |
| `deploy.sh` | `check` (chỉ xem), `deploy`, `deploy-migrated`. Lỗi thì quay về commit cũ. |

## Cấu hình

Không có giá trị bí mật nào trong repo.

- API đọc `/opt/cmp/.env` (Bun tự nạp).
- Web đọc `/opt/cmp-ops/web.env`. `install.sh` tạo file này từ web đang chạy, chỉ
  giữ `PORT`, `NEXT_PUBLIC_*`, `API_MODE`, `API_URL_INTERNAL`.
- Mỗi dịch vụ chạy với môi trường sạch, nên web và đường hầm không nhận
  `DATABASE_URL`.
- Log ở `/opt/cmp-ops/logs/`.

## Cài lần đầu

Sau khi code đã nằm trong `/opt/cmp`:

```bash
bash /opt/cmp/deploy/vps/native/install.sh
```

Lệnh này không tắt gì đang chạy. Nó dừng lại và báo tên biến nếu API đang chạy
khác với `.env`.

Muốn tự bật khi máy khởi động lại:

```bash
bash /opt/cmp/deploy/vps/native/install.sh --boot-hook
```

`--boot-hook` chèn một dòng vào `/run.sh` (file khởi động của nhà cung cấp), ngay
trước khi nó bật SSH. Bản gốc được lưu ở `/opt/cmp-ops/boot-file.backup`. Script
kiểm tra cú pháp trước khi thay, vì file này hỏng thì mất cả SSH. Nhà cung cấp có
thể ghi lại `/run.sh` khi khởi động: chỉ một lần khởi động lại thật mới chứng minh
được. Làm lúc cả nhóm chấp nhận gián đoạn và vẫn đăng nhập được bảng điều khiển
của nhà cung cấp.

## Deploy

```bash
bash /opt/cmp/deploy/vps/native/deploy.sh check
bash /opt/cmp/deploy/vps/native/deploy.sh deploy
```

`deploy` từ chối khi có file migration mới. Script không tự chạy migration: chạy
theo quy trình ở `docs/DEPLOYMENT.md`, rồi dùng `deploy-migrated`.

## Giới hạn

- Đường hầm `trycloudflare` là địa chỉ tạm. Nó đổi mỗi lần đường hầm khởi động
  lại, kể cả sau khi máy khởi động lại. Nếu `BETTER_AUTH_URL`, `CORS_ORIGINS` hay
  `NEXT_PUBLIC_API_URL` trỏ vào địa chỉ đó thì đăng nhập và gọi API sẽ lỗi. Cần
  tên miền cố định.
- Build ghi đè `.next` khi web cũ còn chạy, nên web có thể lỗi trong vài phút
  build.
- Test (`native.test.ts`) chỉ chạy trên Linux và dùng `bun`, `curl`,
  `cloudflared` giả.
