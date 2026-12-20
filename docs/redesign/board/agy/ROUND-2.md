# Phản biện vòng 2 — Giám đốc sáng tạo (`agy`)

## 1. Đồng ý / phản đối hướng chủ tọa (điểm 1–6)

1. **Mở đôi đầu sự kiện rồi một cột — Đồng ý có điều kiện.** Chủ tọa và `codex` đúng: ở sự kiện dài, nửa trái cố định dễ thành giấy dán tường. Tôi nhận hướng này nếu trang mở giữ cỡ phụ bản thật (tranh `≥430×310px`), không teo thành ảnh blog.
2. **Dải chặng đường trong dòng đọc — Đồng ý hoàn toàn.** In bản đồ tĩnh đúng lúc đổi nơi (*"Ê-tam → Bờ đông vịnh Suez · phỏng đoán"*) và rút còn một dòng *"Vẫn ở…"* khi đứng yên là cách kể địa lý trung thực, trả trọn tĩnh lặng cho chữ.
3. **Dòng đầu trang cố định 48px + sợi chỉ 2px, bỏ viên la bàn nổi — Đồng ý 80%.** Đồng ý trên desktop và bỏ viên la bàn nổi vì mobile đã có nút **Bản đồ** ở trên. Chỉ góp ý nhẹ: khi cuộn sâu trên điện thoại, hạ chữ thanh trên về `--ink-3` để sẵn tay mà không tranh sáng với chữ.
4. **Tờ Hải Đồ là lớp xem trước — Đồng ý tuyệt đối.** Phép thử Xuất 14:21 của `codex` rất sắc: xem tuyến Ả Rập hay tự chạy không được làm mất câu đang đọc; chỉ **Đọc từ đây** mới dời chỗ.
5. **Trang chủ Đọc tiếp + Hải đồ 5 hành trình + 5 ấn bản + 66 sách ngay đầu — Đồng ý hoàn toàn.** Ghép cảnh đang đọc với Hải đồ 5 hành trình mở ra không gian lịch sử ngay giây đầu, đồng thời đặt 66 sách ngay tầm tay.
6. **Sáu sửa lỗi UX của `codex` — Đồng ý 100%.** Neo câu khi đổi bản dịch, mở thật 61 sách chữ, luôn ghi *"phỏng đoán"* cạnh tên nơi, chỉ in *Chi tiết* khi có dữ liệu, chặn tìm sai sách (*Giăng 3:16*) và trả `Space` về cuộn trang đều là chuẩn bắt buộc.

---

## 2. Có giữ được linh hồn sách minh họa? Thiếu gì và thêm gì?

**Giữ được phần xương sống, nhưng dễ trượt thành trang blog có ảnh bìa nếu thiếu chất liệu ấn phẩm.**

- **Thiếu gì:** Mất cảm giác hai trang giấy đối diện xuyên suốt lúc đọc. Khi cuộn sâu xuống giữa chương, tranh đã khuất; nếu phần mở đầu đặt lỏng lẻo trên nền trắng phẳng, trang chữ sẽ trông như bài báo thường.
- **Thêm gì để không thành blog:**
  1. **Tờ phụ bản tràn ngang (`--bg-plate`):** Đặt trang mở trên dải giấy bồi đậm hơn một bậc, tách khỏi chữ bằng nét kẻ đôi mảnh — như tờ phụ bản kẹp đầu chương, bỏ hẳn thẻ bo góc 14px hay đổ bóng nổi.
  2. **Tranh sạch, khung bản khắc:** Không đè nút lên tranh; giữ tỷ lệ 4:3, lồng đường chỉ mảnh (`inset: 6px`), đặt *"Xem tranh lớn ↗"* lặng lẽ dưới mép tranh.
  3. **Dải chặng đường kiểu hải đồ khắc:** Vẽ bờ biển thật, tuyến Xanh Chàm và chấm Vàng Trụ Lửa thay vì hộp xám có icon ghim.
  4. **Lộ chữ ngay màn đầu:** Trang mở kết thúc trước nửa màn hình để `CHƯƠNG 14 · TT1925` và **5–8 dòng Kinh Thánh** hiện ngay khung nhìn đầu.

---

## 3. Ba chi tiết thị giác quyết định chất lượng

1. **Kỷ luật chiều cao Trang Mở (`1440×900`):** Thanh đầu `48px`; dải `--bg-plate` (`#F2ECE0` sáng / `#211D19` tối) rộng nội dung `1080px`, đệm trên/dưới `22px`, lưới trái **`436×316px`** (tranh 4:3 + dòng chú thích), khe `44px`, phải `1fr`. Dải mở cao **`~380px`** (dừng ở `y ≈ 428px`), để cột Kinh Thánh rộng **`640px`**, cỡ **`19px / 34px`** hiện trọn **6–9 dòng ngay màn đầu** (laptop `779px` vẫn `≥5` dòng).
2. **Tương phản Dải Chặng Đường vs. Dòng Tiếp Nối:** Đổi nơi (20→21, 22→23) dùng dải SVG tĩnh cao **`74px`** (mobile `64px`), viền `1px solid #BBAE98` (tối `#4D443A`), biển `#D4E1E6` / đất `#EAE1CE` (tối `#1A2730` / `#2A251F`), tuyến `#23526B` (`2.5px`), đích `#C4731C` (`r=5px`), chữ `Be Vietnam Pro 12.5px`. Cùng nơi (21→22) rút thành một dòng cao **`36px`** có hai nét mảnh `#DDD4C3` và chấm vàng `7px`: *"Vẫn ở Bờ đông vịnh Suez · phỏng đoán"*.
3. **Sợi chỉ `2px` & nhịp dấu tiếng Việt:** Sợi chỉ `2px` ở mép dưới thanh `48px`, chia 6 đoạn theo hồi (`7:10:5:4:6:2`, khe `4px`), đoạn đã qua `#23526B` (`0.6`), chấm hiện tại `#C4731C` (`7px`). Tựa sự kiện `34px / 42px` (desktop) và `26px / 33px` (mobile), `Literata 600` (`line-height ≥ 1.24`), chấm dứt dính dấu.

---

## 4. Một điều vẫn giữ dù ban cố vấn không theo

**Tôi bảo lưu nút "Đặt cạnh chữ" (Split Pin) trên desktop `≥1440px` khi người đọc chủ động mở *Chi tiết* hoặc *Bản đồ*.** Mặc định một cột hợp cho đọc tuần tự; nhưng với mô hình 6 bước Đền Tạm của Lê-vi Ký hay lúc đối chiếu lộ trình với từng câu Kinh Thánh, lớp phủ che kín văn bản là bước lùi. Một nút ghim tùy chọn giữ tinh hoa Sách Mở Đôi đúng lúc cần đối chiếu, không làm nặng mặc định.
