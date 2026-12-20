## Review thiết kế: Nhân vật đồng hành

Đối chiếu thiết kế gốc ([vote-nv-agy.md](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/vote-nv-agy.md), [vote-nv-codex.md](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/vote-nv-codex.md)), [art.ts](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/src/lib/features/companion/art.ts) và 6 ảnh chụp ([desk-day](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-desk-day.png), [desk-night](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-desk-night.png), [phone-day](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-phone-day.png), [phone-night](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-phone-night.png), [plain-phone-night](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-plain-phone-night.png), [off-phone-night](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-off-phone-night.png)).

### 1. Chấm điểm (1–10)

| Tiêu chí | Điểm | Nhận xét |
| :--- | :---: | :--- |
| **Hấp dẫn** | **6/10** | Chú sẻ dịu mắt trên desktop nhưng tổng thể hơi nhạt; cả 6 ảnh chưa thấy hoa huệ nở hay khoảnh khắc đặc biệt. |
| **Không làm phiền đọc** | **9/10** | Rất tốt: bật/tắt ở Lu-ca 15 không lệch lề, không bóp cột chữ, giữ nguyên văn xuôi và số câu. Trên điện thoại chim hơi sát chữ. |
| **Trang nghiêm** | **9/10** | Tiết chế, hòa hợp nền giấy ấm và chữ serif sách in, không gây cảm giác hoạt hình. |
| **Hợp chế độ tối** | **6/10** | Không chói, nhưng chim hơi chìm xám vì nhiều lớp `opacity` thấp; thân chiên (`SHEPHERD`) dùng `var(--surface)` sẽ hóa đen trên nền tối. |

### 2. Có đúng tinh thần bản lai không?

**Đạt khoảng 80% tinh thần bản lai** (AGY B + Codex B + khoảnh khắc Codex A):
- **Đúng:** Giữ mạch văn xuôi, một sẻ lề trái, bỏ `feTurbulence` nặng máy, tắt không để padding thừa, có sẵn motif riêng (`flyer`, `SHEPHERD`, `WAVE`).
- **Chưa trọn:** Thiếu dấu ấn hoa huệ cuối đoạn — điểm nhấn báo tiến độ của AGY B — trong mọi ảnh (kể cả cuối đoạn Lu-ca 15:10 và Ma-thi-ơ 6:34). Nét SVG còn hơi hình học và trên điện thoại chim bị ép sát mép trái (~2–4px).

### 3. Kết luận: **CẦN SỬA**

Nền tảng bố cục và độ trang nghiêm đã vững; cần 5 sửa cụ thể:

1. **Sửa nền tối trong [art.ts](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/src/lib/features/companion/art.ts):** Thay `fill="var(--surface)"` trên thân chiên (`SHEPHERD`) bằng tông sáng thích ứng từ `currentColor` để không hóa đen ở chế độ tối; tăng nhẹ độ đậm (~+0,12 opacity) cho sẻ ở dark mode để rõ mỏ, chân.
2. **Căn lại sẻ trên điện thoại:** Thu nhỏ còn 14–16px trên màn hình hẹp và đặt giữa rãnh lề trái, tạo khoảng thở đều giữa mép màn hình và chữ đầu dòng (như *"mất."* ở [plain-phone-night](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a859974c402f29878/docs/improve/cycle-3/shots/companion-plain-phone-night.png)).
3. **Kích hoạt và trau chuốt hoa huệ (`LILY`):** Kiểm tra điều kiện để hoa huệ nở rõ ở cuối đoạn đã đọc; thêm nhụy `var(--rubric)` và một lá nhỏ ở cuống cho mềm mại hơn.
4. **Phân biệt `SHEPHERD` và `dove`:** Thêm tai, chân nhỏ cho chiên trên vai người chăn (hiện dễ nhầm thành khăn quàng) và tách hình cánh/đuôi cho `flyer(true)` thay vì dùng chung dáng sẻ.
5. **Bổ sung ảnh nghiệm thu:** Chụp thêm hoa huệ nở cuối đoạn, khoảnh khắc đàn sẻ bay ở Ma-thi-ơ 6:26 (kiểm tra va chạm chữ) và mục bật/tắt trong bảng `Aa`.
