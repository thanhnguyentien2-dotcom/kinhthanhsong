> *Lưu ý: Do môi trường chỉ có công cụ đọc file theo đường dẫn cụ thể và không chạy shell để liệt kê thư mục `docs/improve/ideas/demos/shots/`, mình chưa lấy được tên file ảnh để mở; đánh giá dưới đây dựa trên phân tích mã nguồn 3 file HTML, [SPEC.md](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/SPEC.md) và mã nguồn ứng dụng.*

### 1. Bảng chấm điểm (1–10; Chi phí: 10 = rẻ/dễ tích hợp nhất)

| Demo & Phương án | Hấp dẫn | Phục vụ đọc | Trang nghiêm | Khả thi ĐT | Chi phí | TB |
|---|---:|---:|---:|---:|---:|---:|
| [bien-re.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/bien-re.html) · **A** (Cuộn) | 9 | 6 | 8 | 5 | 7 | **7.0** |
| [bien-re.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/bien-re.html) · **B** (Từng câu) | 8 | 7 | 9 | 6 | 7 | **7.4** |
| [ru-to.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ru-to.html) · **A** (Cảnh ngang) | 7 | 6 | 7 | 6 | 6 | **6.4** |
| [ru-to.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ru-to.html) · **B** (Khoảnh khắc lề) | 8 | 9 | 9 | 8 | 5 | **7.8** |
| [ban-do-song.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ban-do-song.html) · **A** (Dải cuộn) | 8 | 7 | 9 | 8 | 8 | **8.0** |
| [ban-do-song.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ban-do-song.html) · **B** (Cố định/chặng) | 9 | 9 | 9 | 8 | 9 | **8.8** |

### 2. Lựa chọn cho từng demo

- **Vượt Biển Đỏ — Chọn B (lai nhẹ A):** B chạy từng nhịp 1,5 giây khi sang câu rồi đứng tĩnh giúp mắt tập trung đọc chữ, giữ sự trang nghiêm và tránh lướt nhanh mất khe sáng. Lai thêm tua ngược êm khi cuộn lên và nút thu gọn khung tranh trên điện thoại.
- **Ru-tơ mót lúa — Chọn B (tranh tĩnh + khoảnh khắc lề):** B bỏ tranh dính sticky (chỉ giữ dải mặt trời 34 px), các tiểu cảnh màu nước nở theo câu rất dịu mắt và tránh dáng xoay khớp hông hơi cứng của A. Có thể mượn dải ánh sáng sáng→chiều từ A khi mở tranh lớn.
- **Bản đồ sống — Chọn B (cột phải cố định, thấm theo chặng):** B khớp sẵn bố cục 2 cột máy tính và dải gọn điện thoại của [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte), không rung nét mực khi lắc tay nhẹ, thể hiện rõ 2 giả thuyết tuyến đường. Nên kích hoạt ngay khi *vào* chặng thay vì đợi đọc *hết*.

### 3. Lỗi cụ thể trong mã cần sửa trước khi đưa vào app

- **[bien-re.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/bien-re.html):**
  - `Giảm chuyển động` gọi `paint(30)` khi biển đã khép (`gap=0`, đoàn dân biến mất), làm mất cảnh biển rẽ; cần dừng ở trạng thái đỉnh điểm (câu 22–24).
  - `<figure>` sticky gộp `<nav>` + SVG 4:3 + `<figcaption>`, chiếm ~43–55% chiều cao màn hình 390 px; nút mobile thấp hơn chuẩn chạm 44 px.
  - 3 lớp `<rect>` 800×600 dùng `feTurbulence` (`numOctaves=5`) + `mix-blend-mode` phủ lên lớp động, cùng `#mist` gắn `filter="url(#wash)"` nhưng vẫn đổi `opacity` mỗi khung hình → dễ rớt FPS trên máy yếu.
  - Câu 29 tả dân đi giữa hai vách nước nhưng `gap` đã đóng từ 28.35; thanh `#line` chưa có fallback JS cho Safari.
- **[ru-to.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ru-to.html):**
  - Phương án B không thật sự tĩnh: `.reaper .torso`, `.clouds`, `.sway` vẫn chạy vô hạn vì chỉ tắt ở `.rm *`, chưa tắt ở `body[data-v=b]`.
  - `.clouds` vừa gắn `filter="url(#wc-soft)"` vừa chạy `animation: drift` (animate phần tử có filter).
  - Bật `Giảm chuyển động` ở B khiến giỏ lúa câu 17 kẹt ở `scaleY(.06)` (rỗng) do `.rm *` hủy `@keyframes rise`.
  - Chèn `<figure class="moment">` vào trong `<p class="v">` (sai chuẩn HTML); dưới 1180 px, `.moment` ẩn bằng `opacity:0` vẫn chiếm chỗ tạo khoảng trống giữa các câu.
  - Ở A, `sin(t*17*8.5)` làm Ru-tơ cúi bật liên tục khi cuộn; Bô-ô trượt bám dính `rx+160`.
- **[ban-do-song.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/ban-do-song.html):**
  - Vòng `requestAnimationFrame(tick)` chạy 60 fps vĩnh viễn cả khi đứng yên → tốn pin; cần dừng khi `p === target`.
  - Ở B, điều kiện `r.bottom <= rl` khiến nét mực vẽ trễ một chặng và chặng cuối khó kích hoạt nếu thiếu phần đệm dưới.
  - `.sec { opacity: .5 }` làm mờ các câu lân cận; listener `prefers-reduced-motion` chỉ bắt chiều bật.
  - Chụm nhãn tại Ram-se/Su-cốt/Ê-tam và cuối tuyến Ả Rập; `void s.bl.getBoundingClientRect()` gây ép reflow.

### 4. Thứ tự đưa vào app

1. **Bản đồ sống (B):** Chi phí thấp và phủ rộng nhất vì [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte) đã có `line-gradient`, `line-progress`, `along()` và `Journey`; dùng ngay cho mọi sách có tuyến đường (tách phần nền bản đồ màu nước sang pha sau).
2. **Vượt Biển Đỏ (B lai A):** Bổ sung tiến độ theo câu và khoảng `start/end` vào [motion.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/motion.ts) và [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte), tạo điểm nhấn lớn và tái dùng cho các cảnh khác (Si-na-i, ma-na, tối tăm).
3. **Ru-tơ (B — khoảnh khắc lề):** Làm sau vì cần thiết kế bố cục lề mới cho khung đọc và tốn công vẽ riêng từng tiểu cảnh theo câu.
