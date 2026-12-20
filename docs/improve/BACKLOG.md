# Cải tiến liên tục: backlog

Quy trình mỗi vòng: ban cố vấn (Claude chủ tọa · Sonnet · codex · agy) chọn việc → agent con làm trên worktree riêng, có test → chủ tọa review, chạy `check` / `test` / `validate` / `build:compact` → commit, push `redesign/normal` (CI tải lên bản xem trước Cloudflare). Được push mọi nhánh, kể cả `main` (production) — ứng dụng đang phát triển (chủ sản phẩm, 20/12). Mỗi thay đổi qua review chéo của agent trước khi gộp.

**Nguyên tắc (chủ sản phẩm, 20/12/2026): cải tiến liên tục và luôn review nhiều phương án.** Việc thiết kế hay trải nghiệm nào cũng dựng ít nhất 2–3 phương án (bản mẫu chạy được hoặc ảnh), để ban cố vấn chấm chéo và chủ sản phẩm xem trước rồi mới triển khai. Không chốt cứng một hướng duy nhất; phương án thắng ở vòng này vẫn bị thách thức ở vòng sau.

**Mục tiêu (chủ sản phẩm, 20/12/2026): ứng dụng thu hút, dễ nhìn, dễ sử dụng.** Mỗi vòng có tổ thiết kế (agy, codex) chấm điểm theo ba tiêu chí này trên ảnh chụp bản đang chạy, rồi đọc chéo và bình luận bài của nhau; chủ tọa chốt.

Nguồn việc: [../redesign/DESIGN.md](../redesign/DESIGN.md) (thiết kế đã chốt, tám phép thử nghiệm thu) và báo cáo của từng vòng trong `cycle-N/`.

## Đang làm (vòng 1)

| # | Việc | Người làm | Trạng thái |
|---|---|---|---|
| 1 | Sửa mã VNI cũ trong `static/text/vi1925` (≥921 câu) | Sonnet | đang làm |
| 2 | Bỏ chú thích lẫn vào chữ KJV | Sonnet | đang làm |
| 3 | `parseRef` bỏ qua tên sách ("Giăng 3:16" khi đang ở Xuất) — phép thử 7 | codex | đang làm |
| 4 | Rà soát QA, lập backlog vòng 2 | agy | đang làm |
| 5 | Chấm thiết kế bản đang chạy (thu hút, dễ nhìn, dễ dùng) | agy, codex | đang làm |
| 6 | Đọc chéo, bình luận bài chấm của nhau | agy ↔ codex | chờ 5 |

## Chờ

- 61 sách chỉ có chữ là ngõ cụt: đọc theo chương, sửa `page.server.ts` và `compact-build.mjs`.
- Journey xem trước tách khỏi Journey đang đọc.
- Neo theo câu (đổi bản dịch, đổi cỡ chữ không mất vị trí) — phép thử 5.
- Dựng trang đọc ba cột theo thiết kế — phép thử 1, 2.
- Thư viện mới, tờ hải đồ, ban đêm "đèn dầu".
- Bổ sung nội dung: sự kiện và tranh cho thêm sách.

## Cần đối chiếu bản in 1925

Các câu dưới đây do agent dựng lại từ ngữ cảnh và KJV, chưa có bản gốc để so (commit 41ae651). Khi có nguồn chuẩn thì đối chiếu lại:

- II Sa-mu-ên 12:6
- Các Quan Xét 7:11
- I Các Vua 11:1
- Mác 16:20

Hai câu dưới đây còn nghi vấn nhưng chưa sửa:

- Ê-sai 57:3 "đĩ thõa"
- Lu-ca 11:34 "sõi sàng"
