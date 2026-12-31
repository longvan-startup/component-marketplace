# Cài đặt Control Room, làm một lần

Dành cho agent đang giúp @NguyenTuMinhLong hoặc @DaoDungVan nối trang `/control-room` với GitHub. Cách trang hoạt động nằm ở mục "Control Room" trong [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Agent cần biết trước

- Chỉ dẫn từng bước, đợi người dùng làm xong mới sang bước sau. Các bước này nằm trên trang GitHub và Vercel, cần chính chủ tổ chức hoặc chủ project bấm.
- **Không hỏi, không đọc, không in client secret hay khóa bypass.** Người dùng tự dán thẳng từ GitHub hoặc Vercel sang ô của Vercel. Nếu họ lỡ dán vào chat thì bảo họ xóa khóa đó và tạo khóa mới.
- Không tự release, không tự duyệt, không tự merge. Client ID không phải bí mật.
- **Thứ tự quan trọng: xong bước 1 đến 3 rồi mới merge PR.** Vercel chỉ đưa biến mới vào bản dựng tạo sau khi thêm biến, và `CD preparation` không dựng lại một commit đã dựng. Nếu lỡ merge trước, cần thêm một commit mới trên `main` để có bản dựng mới.

## Bước 1: chỉnh GitHub App có sẵn (chủ tổ chức)

App `marketplace-control-room` còn lại từ Control Room cũ, không tạo app mới.

1. Mở [cài đặt app](https://github.com/organizations/longvan-startup/settings/apps/marketplace-control-room). Ở **Callback URL**, xóa địa chỉ cũ và điền địa chỉ dưới đây. Tắt **Webhook** nếu đang bật. Bấm Save.

   ```
   https://luva-admin.vercel.app/api/admin/control-room/github/callback
   ```

2. Trong **Optional features** của app, giữ tính năng user access token có hết hạn ở trạng thái bật.
3. Mở [quyền của app](https://github.com/organizations/longvan-startup/settings/apps/marketplace-control-room/permissions), phần Repository permissions: **Actions** và **Deployments** đều là Read and write. Bấm Save.
4. Mở [app đã cài](https://github.com/organizations/longvan-startup/settings/installations), chọn Configure ở app này. Chấp nhận quyền mới và kiểm tra app chỉ cài vào `component-marketplace`.

Agent tự kiểm tra bằng lệnh chỉ đọc, cần tài khoản `gh` là chủ tổ chức:

```sh
gh api orgs/longvan-startup/installations --jq '.installations[] | select(.app_slug == "marketplace-control-room") | {permissions, repository_selection}'
```

Đúng khi có `"actions":"write"`, `"deployments":"write"` và `"repository_selection":"selected"`. Chưa thấy `deployments` nghĩa là quyền mới chưa được chấp nhận ở mục 4.

## Bước 2: thêm hai biến vào Vercel (chủ project)

1. Trong trang cài đặt app ở bước 1, bấm **Generate a new client secret**. Để nguyên tab đó.
2. Mở project web và API `component-marketplace` trên Vercel, vào Settings, Environment Variables. Thêm cho môi trường **Production**:

   | Tên                        | Giá trị                                      |
   | -------------------------- | -------------------------------------------- |
   | `GITHUB_APP_CLIENT_ID`     | `Iv23li4fDZL6xXPdgAik`                       |
   | `GITHUB_APP_CLIENT_SECRET` | Secret vừa tạo, dán thẳng từ tab GitHub sang |

3. Kiểm tra `ADMIN_URL` ở cùng chỗ đang là `https://luva-admin.vercel.app`.
4. Quay lại GitHub, xóa các client secret cũ của app.

Phải có đủ cả hai biến. Thiếu một biến thì API không khởi động. Không cần `GITHUB_RELEASE_TOKEN`, nếu đã tạo thì xóa đi.

## Bước 3: mở nút Xem trước (chủ project, có thể để sau)

1. Bật **Protection Bypass for Automation** trong Settings, Deployment Protection của cả hai project `component-marketplace` và `luva-admin`.
2. Chép khóa của `luva-admin` vào project `component-marketplace` với tên `VERCEL_ADMIN_BYPASS_SECRET`, môi trường Production. Khóa của `component-marketplace` thì Vercel tự thêm.

Bỏ qua bước này thì vẫn release và duyệt được, chỉ không có nút Xem trước.

## Bước 4: merge và release

1. Merge PR vào `main`, đợi CI và `CD preparation` xanh.
2. Lần này vẫn release tay bằng form `Production release`: `vercel-services` trước, xanh rồi mới tới `vercel-admin`.

## Bước 5: thử

1. Mở <https://luva-admin.vercel.app/control-room>, bấm **Kết nối GitHub** và đồng ý.
2. Trang phải hiện tên GitHub của mình, bản đang chạy và danh sách GitHub Actions.
3. Lần có bản mới tiếp theo, release từ trang này và bấm Duyệt. Chạy được trọn một lượt thì mới đóng issue #572.

## Khi bị lỗi

| Trang báo                                 | Nguyên nhân và cách sửa                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Control Room chưa được nối với GitHub     | Bản đang chạy chưa có biến. Xem lại bước 2, rồi release một bản dựng tạo sau khi thêm biến.            |
| GitHub báo `redirect_uri` không hợp lệ    | Callback URL ở bước 1 sai hoặc chưa Save. Phải giống từng ký tự.                                       |
| Kết nối chưa xong                         | Client secret sai hoặc đã bị xóa, hoặc để quá 10 phút mới đồng ý. Bấm lại; vẫn lỗi thì làm lại bước 2. |
| GitHub App chưa đủ quyền trên repo        | Quyền mới chưa được chấp nhận, hoặc app chưa cài vào repo. Xem lại mục 3 và 4 của bước 1.              |
| GitHub của bạn chưa có quyền trên repo    | Tài khoản GitHub đó không có quyền Write. Bấm "Dùng tài khoản GitHub khác" hoặc nhờ thêm vào repo.     |
| Bạn không nằm trong danh sách người duyệt | Thêm người đó vào required reviewers của environment `production` trên GitHub.                         |

## Thử với API trên máy

Thêm `http://localhost:4000/admin/control-room/github/callback` làm Callback URL thứ hai trong lúc thử, xong thì xóa. Khai báo hai biến ở bước 2 và `ADMIN_URL=http://localhost:3001` trong `.env` trên máy, không commit.
