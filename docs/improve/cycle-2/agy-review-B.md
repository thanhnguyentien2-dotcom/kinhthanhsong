## Đánh giá thiết kế — Lát B (Màn đầu Thư viện)

Đối chiếu yêu cầu tại [DECISIONS.md](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/cycle-2/DECISIONS.md), mã [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/src/routes/+page.svelte), ảnh trước ([desk-home.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/cycle-1/shots/desk-home.png), [phone-home.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/cycle-1/shots/phone-home.png)) và bốn ảnh sau ([B-home-desk-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-desk-day.png), [B-home-desk-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-desk-night.png), [B-home-phone-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-phone-day.png), [B-home-phone-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-phone-night.png)).

### 1. Điểm trước / sau (1–10)

| Tiêu chí | Trước | Sau | Nhận xét ngắn |
|---|---:|---:|---|
| Thu hút | 6 | 8 | Kéo 5 tranh minh họa lên màn đầu cùng bảng màu tối đèn dầu ấm tạo rõ khí chất sổ tay hành trình. |
| Dễ nhìn | 6 | 8 | Tựa 2 dòng gọn nhịp, bỏ hẳn vòng tròn méo và quầng sáng chói; phân cấp rõ ở cả sáng lẫn tối. |
| Dễ dùng | 5 | 8 | Gom đủ 4 lối vào chính (tìm, đọc tiếp, 66 sách, 5 hành trình) lên màn đầu trên cả máy tính lẫn điện thoại. |

### 2. Kiểm tra từng yêu cầu

- **Tựa 56px máy tính / 36px điện thoại, tối đa 2 dòng:** **Đạt.** Đúng thông số trong [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/src/routes/+page.svelte), ngắt đúng 2 dòng ở cả 4 ảnh.
- **Thẻ Đọc tiếp (kem ban ngày, nền `--plate` viền hổ phách ban đêm, bỏ quầng sáng):** **Đạt.** Bản đêm nền tối viền `--fire` rất dịu mắt; bản ngày nền `--paper`, không quầng sáng.
- **Ô tìm kéo lên màn đầu:** **Đạt.** Đặt ngay dưới tựa/lời dẫn, nối `CommandPalette` (Ctrl/Cmd+K).
- **Lối vào 66 sách:** **Chưa đồng nhất.** Có `MỤC LỤC ĐỦ 66 SÁCH` trên máy tính và [B-home-phone-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-phone-day.png), nhưng **vắng hẳn** trong [B-home-phone-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-phone-night.png) (nghi ảnh chụp chưa đồng bộ bản mã mới nhất).
- **Năm hành trình kéo lên màn đầu:** **Đạt bố cục, lệch trạng thái tiến độ.** Cả 5 sách lên trọn màn đầu (5 cột máy tính, 5 dòng điện thoại), nhưng ở 3 ảnh đang *Đọc tiếp Xuất Ê-díp-tô Ký (21/34)*, thẻ *Xuất Ê-díp-tô Ký* ngay dưới lại hiện trống tiến độ (`34 SỰ KIỆN`).
- **Bỏ vòng tròn méo:** **Đạt.** Đã gỡ hoàn toàn trên cả hai thiết bị.

### 3. Kết luận: **CẦN SỬA**

Bản làm lại tiến bộ rõ rệt, cần xử lý 4 điểm nhỏ sau trước khi gộp:

1. **Kiểm tra và chụp lại [B-home-phone-night.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-phone-night.png):** Xác nhận liên kết `MỤC LỤC ĐỦ 66 SÁCH` hiển thị đầy đủ trên bản tối điện thoại khớp với [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/src/routes/+page.svelte).
2. **Đồng bộ tiến độ giữa thẻ Đọc tiếp và hải đồ:** Tại [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/src/routes/+page.svelte#L25-L36), lấy thêm `lastRead()` làm nguồn dự phòng cho `progress` (và cân nhắc điều kiện `i >= 0` nếu muốn hiện cả sự kiện đầu) để thẻ *Xuất Ê-díp-tô Ký* hiện đường đã đi + chấm hổ phách khớp `21 / 34`.
3. **Tăng độ tách lớp thẻ Đọc tiếp ban ngày:** Trên [B-home-desk-day.png](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a3fb9088fafbccc90/docs/improve/cycle-2/shots/B-home-desk-day.png), nền `--paper` (`#f2ece0`) gần `--surface` (`#faf6ee`) làm trạng thái *Bắt đầu với Sáng-thế Ký* hơi chìm; tăng nhẹ độ đậm viền hoặc thêm `box-shadow: var(--shadow-sm)` (không tạo quầng sáng).
4. **Cân lại nhịp dọc màn đầu:** Trên máy tính, `.title-page` dùng `align-items: end` để lại khoảng trống lớn phía trên thẻ Đọc tiếp — đổi sang `align-items: center`; trên điện thoại, giảm nhẹ đệm dọc quanh `.all` (hoặc căn trái gọn hơn) để dòng *Ma-thi-ơ* thoáng hơn mép dưới.
