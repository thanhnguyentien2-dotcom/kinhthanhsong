# Vòng 2: quyết định của chủ tọa

Căn cứ: bài chấm [codex](../cycle-1/codex-design.md), [agy](../cycle-1/agy-design.md) và hai bài đọc chéo [codex → agy](../cycle-1/codex-on-agy.md), [agy → codex](../cycle-1/agy-on-codex.md).

**Điểm sau đọc chéo:**

| Tiêu chí | codex | agy |
|---|---|---|
| Thu hút | 7,5 | 6 |
| Dễ nhìn | 6,5 | 6 |
| Dễ dùng | 5 | 5 |

Hai bên thống nhất 10 việc, gần như cùng thứ tự.

## Phân xử chỗ bất đồng

| Bất đồng | Phán quyết | Lý do |
|---|---|---|
| Tựa trang chủ: codex muốn 64–80 px, agy muốn 40–48 px | **56 px trên máy tính, 36 px trên điện thoại, tối đa hai dòng** | Giữ bản sắc chữ lớn nhưng kéo hải đồ và ô tìm lên màn đầu |
| Thẻ Đọc tiếp: codex muốn kem sáng, agy muốn nền tối | **Ban ngày dùng kem; ban đêm dùng nền `--plate` có viền hổ phách. Cả hai bỏ quầng sáng** | Hành động chính vẫn nổi, nhưng không chói mắt dưới đèn dầu |
| Token màu và cỡ chữ | **Theo `_base.css` đã chốt** (`#1A1714/#211D19`, 18,5 px / 1,85) | Đã đo số dòng hiển thị ở 1440 × 779 |
| La bàn và km trên dòng chuyển chặng | **Không làm** | Số liệu tạo cảm giác chính xác giả với nơi chỉ biết theo vùng |

## Lát cắt vòng 2

Các lát cắt chia theo file để chạy song song. Lát nào cũng được agent khác review chéo trước khi gộp.

| Lát | Việc (số trong danh sách 10 việc) | File chính | Người làm | Người review |
|---|---|---|---|---|
| A | Bảng tối đèn dầu, dọn lỗi thị giác: sọc nền, `.sun-halo`, `VerseBar`, toast PWA, chấm tiến trình bị cắt (9) | `app.css`, `Sketch.svelte`, `VerseBar.svelte`, toast | Sonnet | agy (xem ảnh) |
| B | Màn đầu Thư viện: ô tìm, Đọc tiếp, lối vào 66 sách, hải đồ năm hành trình, bỏ vòng tròn méo (6) | `src/routes/+page.svelte`, `features/library` | codex | agy |
| C | Neo theo câu: lưu, khôi phục, đổi bản dịch và cỡ chữ không mất câu (2) | `engine/persist.ts`, `Reader.svelte`, phần lưu trong `Workspace.svelte` | Sonnet | codex |
| D | Tách Journey xem trước, Tờ hải đồ (3) | `Workspace.svelte`, journey, map | sau C | |
| E | Bìa tách khỏi trang đọc, tranh 4:3, đầu trang 48 px, bỏ thanh đáy điện thoại (4, 5) | `Reader.svelte`, shell | sau C | |
| F | Cột trái theo hồi, cột phải tinh gọn (7, 8) | `features/journey`, `stage` | sau E | |
| G | Kiểm tiếng Việt, bộ ảnh vòng 2 (10) | — | cuối vòng | |
