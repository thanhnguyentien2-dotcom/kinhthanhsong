## Review thiết kế — Lát E (Trang đọc)

Đối chiếu bản trước ([desk-exod.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/cycle-1/shots/desk-exod.png), [phone-exod.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/cycle-1/shots/phone-exod.png)), bản sau ([E-reader-desk-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-reader-desk-day.png), [E-reader-desk-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-reader-desk-night.png), [E-reader-phone-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-reader-phone-day.png), [E-reader-phone-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-reader-phone-night.png), [E-cover-desk-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-cover-desk-day.png)) và mã nguồn ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/workspace/Workspace.svelte), [app.css](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/app.css)).

### 1. Điểm trước / sau (1–10)

| Tiêu chí | Trước | Sau | Nhận xét |
|---|---:|---:|---|
| **Thu hút** | 6,5 | **8** | Nền sáng/đèn dầu ấm, sạch sọc dọc, tranh 4:3 nổi bật; trừ bìa lộ khung rỗng và nhãn đè tranh. |
| **Dễ nhìn** | 5,5 | **7** | Điện thoại hiện 4 dòng chữ, hết cắt chấm tiến trình; máy tính vẫn **0 dòng Kinh Thánh** trước khi cuộn. |
| **Dễ dùng** | 5 | **6,5** | Đầu trang 48px gọn, bỏ thanh đáy thoáng; nhưng bìa thiếu nút bắt đầu, điện thoại khó nhảy nhanh sự kiện. |

### 2. Từng yêu cầu đạt chưa

- **Bìa tách khỏi trang đọc — Chưa đạt:** Trong [E-cover-desk-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/docs/improve/cycle-2/shots/E-cover-desk-day.png), `.frontis` vẫn nằm trong luồng cuộn (`min-height: calc(100% - 3rem)`), để lộ 1/3 đáy là **khung tranh chấm rỗng** (chưa dựng SVG do lệch sự kiện), thiếu nút *"Bắt đầu đọc"*, và mở sự kiện 1 vẫn dừng ở bìa ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L113)).
- **Tranh 4:3 — Đạt một phần:** Đúng `4 / 3`, đẹp trên điện thoại; nhưng trên máy tính không khống chế chiều cao nên đẩy toàn bộ văn bản xuống dưới nếp gấp (dừng ở `CHAPTER 14`). Nhãn `.zoom` trên điện thoại đè thẳng lên nhân vật Môi-se.
- **Đầu trang 48px — Đạt:** Đúng `48px`, chấm tiến trình hết bị cắt; cần kiểm 5 nút phải cạnh tên sách tiếng Việt dài ở 390px.
- **Bỏ thanh đáy điện thoại — Đạt:** Đã gỡ `.dock`, giải phóng vùng đọc sạch sẽ.
- **Cỡ chữ 18,5px / giãn dòng 1,85 — Đạt:** Khớp [app.css](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/app.css#L20-L21), dễ đọc trên điện thoại.
- **Giữ bố cục 3 cột máy tính — Đạt:** Giữ nguyên sợi chỉ | trang đọc | cột bản đồ.

### 3. Bỏ nút trước/sau trên điện thoại có hại không?

**Có hại mức vừa.** Bỏ thanh đáy cố định là đúng để không che chữ, nhưng bỏ hẳn Trước/Sau khiến người đọc khó chuyển nhanh qua sự kiện dài (vd Xuất 14 gồm 31 câu), phải mở ngăn kéo Hành trình tự dò vị trí và mất cảm giác "lật chặng" như máy tính. Nên đặt cặp nút Trước/Sau **nằm trong dòng cuộn cuối mỗi sự kiện** thay vì thanh đáy cố định.

### 4. Kết luận: **CẦN SỬA**

1. **Giới hạn tranh 4:3 & nén đầu sự kiện máy tính** ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L588-L654)): Đặt `max-width: min(100%, 540px)` (hoặc `max-height: 44vh`) căn giữa, giảm đệm `.plate`/`h2`/`h3` để 1440×900 thấy trọn tranh + 3–5 dòng Kinh Thánh.
2. **Tách bìa trọn màn & thêm nút "Bắt đầu đọc"** ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L430-L435)): Dùng `min-height: calc(100dvh - 48px)` (hoặc màn bìa riêng) tránh lộ khung tranh rỗng; thêm CTA cuộn thẳng vào sự kiện 1.
3. **Bỏ viên thuốc `.zoom` đè tranh trên điện thoại** ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L446)): Giữ chạm vào tranh để phóng lớn, đặt chú thích mảnh dưới khung tranh.
4. **Thêm Trước/Sau nội tuyến cuối sự kiện trên điện thoại** ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L455-L479)): Kèm tên sự kiện kế tiếp ngay trong luồng chữ.
5. **Sửa đệm `.where` & kiểm đầu trang tiếng Việt** ([Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/reader/Reader.svelte#L642-L654), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-ad5da36fae26815c5/src/lib/features/workspace/Workspace.svelte#L261-L280)): Thêm `padding-top: 0.65rem` cho `.event-head .where` tránh dính vạch kẻ ngang; kiểm *"Xuất Ê-díp-tô Ký"* ở 390px.
