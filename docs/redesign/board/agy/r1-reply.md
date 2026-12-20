Đã hoàn thành vòng 1 cho **Hành Trình Kinh Thánh** trong vai trò giám đốc sáng tạo (`agy`). Toàn bộ phân tích và phác thảo nằm trong `docs/redesign/board/agy/`.

### 1. Tóm tắt 3 hướng concept

1. **Hướng A — Sách Mở Đôi: *"Bản Ký Sự Minh Họa"*** *(The Open Illustrated Folio)*  
   Xóa bỏ hoàn toàn bố cục dashboard 3 cột trên desktop (bỏ ray sợi chỉ trái và thanh tra xám phải) để tạo thành **hai mặt sách mở đôi cân bằng**: mặt trái (45%) là *Trang Thị Giác* chứa tranh vẽ phác lớn + khung địa đồ sống đủ rộng + chú thích bản khắc (địa danh, giả thuyết tuyến, nhân vật); mặt phải (55%) là *Trang Kinh Thánh* tĩnh lặng tuyệt đối. Trên điện thoại, bỏ thanh dock đáy cố định, thay bằng dải tranh tràn mép + dải địa lý sống mở bản đồ 1 chạm + duy nhất một **Viên La Bàn Nổi** gọn ở góc dưới.
2. **Hướng B — Cuộn Trường Ca: *"Tạp Chí Biên Niên"*** *(The Illuminated Scroll)*  
   Một trục biên tập duy nhất cho cả desktop lẫn điện thoại (không chia cột): văn bản Kinh Thánh chảy giữa lề giấy rộng, ngắt nhịp giữa các sự kiện bằng tờ tranh phác khổ rộng (1040px) và dải bản đồ ngang gấp lại/mở bung tại chỗ.
3. **Hướng C — Hải Đồ Sống: *"Bản Đồ Làm Nền, Bản Thảo Nổi Lên"*** *(The Living Cartographic Atlas)*  
   Bản đồ WebGL chiếm trọn 100% nền màn hình làm sân khấu vĩnh cửu; trang đọc sách và tranh minh họa là một tập bản thảo rời đặt nổi trên mặt bản đồ (desktop có thể gập sang mép, điện thoại là tờ kéo 3 nấc).

### 2. Hướng được chọn

**Chọn Hướng A — Sách Mở Đôi (*"Bản Ký Sự Minh Họa"*):**
- Giữ trọn bản chất **ứng dụng đọc sách cho người lớn** theo tinh thần *"họa sĩ thiết kế truyện"*: chữ Kinh Thánh bất động và là trung tâm, nhưng tranh phác lẫn bản đồ đều được giải phóng thành tờ phụ bản ngang hàng thay vì bị nhốt trong ô nhỏ của sidebar.
- Vận hành mượt cho cả **3 loại nội dung thật** trong repo: sách có hành trình dài (*Xuất Ê-díp-tô Ký, Ma-thi-ơ, Sáng-thế Ký, Ru-tơ*), sách đứng yên một chỗ giàu phần *Chi tiết 3D* (*Lê-vi Ký*), và **61 sách chưa có minh họa** (mặt trái tự gập lại thành trang đọc đơn giữa màn hình).
- Thoát hẳn cảm giác dashboard trên desktop và giải phóng không gian đọc bị kẹp hai đầu trên điện thoại, đồng thời khớp tự nhiên với `Journey.progress` và tối ưu GPU/pin.

### 3. Danh sách file đã tạo

Tất cả file HTML đều tự chứa (CSS & SVG nội tuyến, không JS ngoài, không ảnh ngoài, chỉ dùng Google Fonts `Literata` & `Be Vietnam Pro`), đặt Desktop 1440px và Điện thoại 390px cạnh nhau, kèm công tắc chuyển **Sáng / Tối** và **Thu gọn 72%** thuần CSS ngay thanh trên:

- [NOTES.md](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/board/agy/NOTES.md) — 3 hướng concept, lý do chọn Hướng A, hệ thị giác đầy đủ (bảng màu Sáng *"Giấy Bông & Mực Nâu"* / Tối *"Ánh Đèn Dầu"* đạt tương phản ≥ 4.5:1, phông chữ tiếng Việt, thang cỡ chữ, khoảng cách, bo góc, nét vẽ), nguyên tắc chuyển động, phương án phủ mọi trạng thái mục 6, và 5 lưu ý cho chủ tọa.
- [sketch-home.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/board/agy/sketch-home.html) — Trang chủ & Thư viện: trang tựa đặt cạnh hải đồ sống 5 hành trình, phiếu *Đọc tiếp*, bộ sưu tập 5 ấn bản minh họa với 5 tranh phác SVG, và mục lục 66 sách dạng chỉ mục in ấn.
- [sketch-reading.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/board/agy/sketch-reading.html) — Đang đọc sự kiện 21 *"Vượt Biển Đỏ"* (Xuất Ê-díp-tô Ký 14:1–31, văn bản thật 1925): Sách Mở Đôi 2 mặt trên desktop kèm trạng thái tô sáng câu, và trang cuộn không thanh dock đáy trên điện thoại.
- [sketch-journey.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/board/agy/sketch-journey.html) — Tờ Hải Đồ Hành Trình toàn sách Xuất Ê-díp-tô Ký (34 sự kiện, 6 hồi): bản đồ toàn khổ so sánh trực quan *Tuyến phía nam* và *Tuyến Ả Rập*, ký hiệu độ chắc chắn địa danh, thước 6 hồi và nút tự chạy.
- [sketch-plate.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/board/agy/sketch-plate.html) — Màn "linh hồn" (mặc định Chế độ Tối *"Ánh Đèn Dầu"*): Tấm Xem Lớn chế độ **Chi tiết** của Lê-vi Ký 1 (sơ đồ phối cảnh Đền Tạm có nhãn chỉ trực tiếp), kèm Phiếu Hồ Sơ Nhân Vật (*Môi-se*), Tìm kiếm `⌘K` không dấu, và các trạng thái Offline / Lỗi bản dịch / Sách chỉ chữ.
