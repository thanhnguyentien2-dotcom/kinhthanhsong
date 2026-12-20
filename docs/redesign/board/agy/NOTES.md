# Ghi chú thiết kế vòng 1 — Giám đốc sáng tạo (`agy`)

> **Ứng dụng:** Hành Trình Kinh Thánh (*"Đọc Kinh Thánh, thấy lịch sử hiện ra"*)  
> **Vai trò:** Ý tưởng sáng tạo & phác thảo thị giác  
> **Vòng:** 1 (độc lập)

---

## 1. Chẩn đoán nhanh hiện trạng

Nhìn từ ảnh chụp hiện trạng và mã nguồn (`Workspace.svelte`, `+page.svelte`, `app.css`), bản hiện tại đã có **tâm hồn rất đáng quý** (nét mực phác tay SVG, bảng màu giấy ngà, tư duy nối liền chữ–bản đồ qua `Journey.progress`), nhưng hình hài giao diện vẫn chưa thoát khỏi bộ khung ứng dụng web quen thuộc:

1. **Desktop vẫn đọc ra là dashboard ba cột:** Ray trái (sợi chỉ 34 chấm) + cột giữa (tranh & chữ) + bảng thanh tra bên phải nền xám. Kết quả là chữ Kinh Thánh bị kẹp giữa hai dải công cụ, còn **bản đồ** — thứ làm nên khác biệt lớn nhất của sản phẩm — lại bị nhốt trong một ô chữ nhật nhỏ và đẩy chữ *"Ai có mặt / Đoạn Kinh Thánh"* khuất xuống dưới chân cột phải.
2. **Tranh phác bị đóng khung như thẻ bài blog:** Viền bo góc 14px, đổ bóng nổi, kèm viên nút *"Tranh, bản đồ, chi tiết"* đè lên góc tranh — làm mất cảm giác tranh minh họa nằm tự nhiên trên mặt giấy sách.
3. **Trang chủ là một trang đích (landing page) dọc dài:** Tiêu đề lớn ở giữa, nút mực to, rồi lưới 5 thẻ đều nhau và một khung xám chứa danh bạ 66 sách. Chưa cho người đọc *cảm thấy ngay* địa lý Kinh Thánh hay cảm giác mở một ấn bản mỹ thuật.
4. **Điện thoại bị kẹp hai đầu:** Thanh trên (52px) + dải sợi chỉ ngang + thanh dock dưới (60px) luôn chiếm cố định khoảng 132px chiều cao, làm hẹp không gian đọc sách — trong khi đây là ứng dụng đọc sách ưu tiên điện thoại.
5. **Chế độ tối hơi lạnh:** Tông `#0e1614` (đen ánh lục) tạo cảm giác màn hình lập trình / công cụ kỹ thuật hơn là đọc sách ban đêm dưới ánh đèn ấm.

---

## 2. Ba hướng concept khác nhau thật sự

Cả ba hướng dưới đây đều tuân thủ tuyệt đối các nguyên tắc của đề bài: **không chia chế độ đọc/kể chuyện**, **không bố cục dashboard 3 cột**, **chữ Kinh Thánh tĩnh lặng là trung tâm**, **dùng tranh SVG nét mực**, và **tương thích 100% với engine hiện có** (`Journey.progress`, 5 sách có minh họa kể cả Lê-vi Ký không có tuyến, và 61 sách chỉ văn bản).

---

### Hướng A — SÁCH MỞ ĐÔI: *"Bản Ký Sự Minh Họa"* (The Open Illustrated Folio)

- **Một câu ý tưởng:** Biến ứng dụng thành một ấn bản sách khổ lớn mở đôi trên bàn đọc — **mặt trái là tờ phụ bản tranh phác & địa đồ sống, mặt phải là trang Kinh Thánh tĩnh lặng**; trên điện thoại là một dải sách cuộn liên tục không có thanh đáy cố định.
- **Cấu trúc các màn hình chính:**
  - **Trang chủ (Bàn Sách & Hải Đồ):** Phần mở đầu đặt ngang (desktop) gồm lời hứa + thẻ *Đọc tiếp* bên trái, cạnh **Tấm Hải Đồ Kinh Thánh** (vẽ nét mực vùng Ai Cập – Si-na-i – Ca-na-an – Mê-sô-bô-ta-mi) hiện trực tiếp 5 tuyến hành trình đang có. Bên dưới là bộ sưu tập 5 ấn bản minh họa trình bày bất đối xứng như tờ mục lục tạp chí nghệ thuật, tiếp theo là **Chỉ Mục 66 Sách** dạng bảng in cổ điển có lọc nhanh.
  - **Trang sách (Desktop — 2 mặt cân bằng, xóa bỏ cột thứ ba):**
    - *Đầu trang:* Một dòng chữ mảnh 48px (running header) chứa `Kệ sách / Tên sách ▾`, tên hồi + số sự kiện ở giữa, và `Bản dịch · Tìm ⌘K · Aa` ở phải.
    - *Mặt trái — Trang Thị Giác (~45%, nền giấy phụ bản đậm hơn 1 bậc):* Chứa **Tranh vẽ phác** lớn tràn khung (không bo thẻ SaaS), ngay bên dưới là **Khung Địa Đồ sống đủ rộng** (~420px × 175px) thấy rõ địa hình và tuyến đường, cuối cùng là **Chú thích bản khắc** (địa danh + độ chắc chắn + giả thuyết tuyến, nhân vật bấm được mở hồ sơ). Có nút chuyển gọn ngay chân mặt trái để phóng rộng bản đồ/chi tiết hoặc gập mặt trái khi muốn đọc toàn trang.
    - *Mặt phải — Trang Kinh Thánh (~55%, nền giấy bông sáng dịu):* Duy nhất một cột chữ rộng rãi (60–65 ký tự/dòng), số sự kiện mực son, tựa lớn, lời dẫn nghiêng, văn bản Kinh Thánh liền mạch. Gáy giữa hai mặt có bóng đổ siêu mảnh tạo cảm giác vật lý của cuốn sách mở.
    - *Chân trang:* Một **sợi chỉ tiến trình 2px** cực mảnh chia theo các hồi chạy suốt bề ngang; không có ray trái 34 chấm.
  - **Trang sách (Điện thoại 390px):** Không có thanh dock dưới! Thanh trên siêu gọn tự ẩn khi cuộn đọc. Mở đầu mỗi sự kiện là **tranh phác tràn mép ngang**, ngay dưới là **Dải Địa Lý Sống** (bản đồ thu nhỏ + tên địa danh + chạm 1 cái mở bản đồ toàn màn), rồi tựa, lời dẫn, nhân vật và văn bản Kinh Thánh chiếm 100% khung nhìn. Ở góc dưới phải có duy nhất một **Viên La Bàn Nổi** cực nhỏ (`21/34 · Bản đồ`, tự mờ khi đọc) để mở Hành trình / Bản đồ bất cứ lúc nào.
  - **Bản đồ / Hành trình cả sách:** Mở ra từ khung bản đồ, tên hồi hoặc phím `[` — một **Tờ Hải Đồ Toàn Khổ** với cả 2 giả thuyết tuyến đường (nét liền và nét đứt), bảng chỉ mục sự kiện thu gọn ở cạnh phải, và thước thời gian 6 hồi + nút *Tự chạy* ở đáy.
  - **Tấm xem lớn (Minh họa / Bản đồ / Chi tiết):** Mở như một bản in phòng trưng bày trên nền tối ấm, hỗ trợ cả tranh phác động, bản đồ lớn, lẫn chế độ **Chi tiết** nhiều bước / mô hình 3D (như Đền Tạm trong Lê-vi Ký).
- **Người dùng di chuyển thế nào:** Cuộn tự nhiên mặt phải (desktop) hoặc cuộn dọc (mobile) để đọc liên mạch qua các sự kiện — `Journey.progress` tự kéo tranh, bản đồ và chú thích đi theo. Muốn nhảy chặng hoặc xem toàn tuyến: chạm bản đồ / tên hồi / Viên La Bàn để mở Tờ Hải Đồ, chọn chặng rồi quay lại đúng dòng chữ. Sách chưa có minh họa (61 sách) tự động đóng mặt trái, chỉ giữ Trang Kinh Thánh ở chính giữa màn hình.
- **Điểm mạnh:**
  - Thật sự mang linh hồn *"sách minh họa cho người lớn"* và *"họa sĩ thiết kế truyện"*; loại bỏ triệt để cảm giác dashboard 3 cột.
  - Cả Tranh lẫn Bản đồ đều có diện tích xứng đáng ngang hàng với văn bản mà không hề chen lấn chữ Kinh Thánh.
  - Xử lý mượt mọi loại sách: sách có đường đi (Xuất Hành, Ma-thi-ơ, Ru-tơ), sách đứng yên tại một nơi có phần *Chi tiết* (Lê-vi Ký), và 61 sách chỉ có chữ.
  - Giải phóng hoàn toàn màn hình điện thoại khỏi 2 thanh công cụ kẹp cứng.
- **Rủi ro:**
  - Ở màn hình laptop nhỏ (1080px–1280px), cần tinh chỉnh tỷ lệ mặt trái/phải (ví dụ 42% / 58%) để độ rộng dòng chữ Kinh Thánh không bị bóp dưới 55 ký tự.
  - Với sự kiện dài nhiều chương (như Xuất 25–31), mặt trái đứng yên lâu khi người đọc cuộn sâu — cần bổ sung tín hiệu sống nhẹ (chỉ báo câu đang đọc / nút chuyển nhanh sang Bản đồ hoặc Chi tiết).

---

### Hướng B — CUỘN TRƯỜNG CA: *"Tạp Chí Biên Niên"* (The Illuminated Scroll)

- **Một câu ý tưởng:** Toàn bộ cuốn sách chảy trong **một trục biên tập duy nhất** (không chia cột, không sidebar) — giữa những trang văn bản Kinh Thánh tĩnh lặng là các **tờ tranh phác tràn khổ lớn** và **dải bản đồ gấp ngang** mở ra đúng chỗ chuyển cảnh.
- **Cấu trúc các màn hình chính:**
  - **Trang chủ (Kệ Gáy Sách):** Cuốn đang đọc dở dựng thành bìa sách lớn ở tâm điểm, 4 cuốn minh họa còn lại xếp cạnh như những **gáy sách đứng** có màu mực và họa tiết riêng; chạm gáy nào cuốn đó xoay ra bìa. Mục lục 66 sách nằm phía dưới dạng danh mục hai cột Cựu/Tân Ước.
  - **Trang đọc sách (Chung một cấu trúc cho Desktop và Mobile):**
    - Trên desktop KHÔNG chia cột trái–phải. Trang đọc là một dải giấy dài giữa màn hình: mở đầu sự kiện bằng **tranh vẽ phác khổ rộng** (tới 1040px, vượt ra ngoài biên chữ như tạp chí *The New Yorker* hay sách ảnh), ngay dưới là **Dải Bản Đồ Ngang mỏng** (cao 160px) vẽ đúng đoạn đường từ chặng trước đến chặng hiện tại kèm nhân vật; bấm vào dải bản đồ thì nó **mở bung (expand)** ngay tại chỗ thành bản đồ lớn.
    - Dưới dải bản đồ là cột chữ Kinh Thánh duy nhất (64ch), hai bên là lề giấy trống rất rộng (chỉ đặt số chương và ghi chú câu đã đánh dấu ở lề ngoài).
    - Thanh điều hướng là một **thẻ thước mảnh nổi ở đáy** (desktop) hiển thị `Phần III · 21/34 · Vượt Biển Đỏ` + nút mở Bản đồ toàn sách.
  - **Bản đồ / Hành trình cả sách:** Trượt phủ từ dưới lên thành tờ bản đồ lớn kèm danh sách hồi và nút Tự chạy.
- **Người dùng di chuyển thế nào:** Cuộn một chiều duy nhất từ đầu đến cuối sách; mỗi khi hết một sự kiện, không gian mở rộng ra với tranh khổ lớn và dải bản đồ mới như lật sang chương kế tiếp.
- **Điểm mạnh:**
  - Độ tĩnh lặng khi đọc chữ đạt mức cao nhất; không bao giờ phải chia đôi màn hình trên laptop nhỏ.
  - Tranh vẽ phác khổ 1040px mang lại cảm xúc thị giác rất choáng ngợp ở các cảnh đại sự (Vượt Biển Đỏ, Núi Si-na-i).
  - Rất dễ đồng nhất bố cục giữa desktop, tablet và điện thoại.
- **Rủi ro:**
  - Khi đọc sâu vào giữa một chương dài (như Xuất 14 có 31 câu hay Xuất 25–31 dài 7 chương), cả tranh lẫn bản đồ đều đã cuộn khuất lên trên — làm mờ đi lời hứa *"đọc tới đâu hành trình đi tới đó"* trên desktop.
  - Để kiểm tra vị trí địa lý hoặc nhân vật giữa chừng, người đọc phải cuộn ngược lên hoặc bấm mở lớp phủ, tăng ma sát thao tác.

---

### Hướng C — HẢI ĐỒ SỐNG: *"Bản Đồ Làm Nền, Bản Thảo Nổi Lên"* (The Living Cartographic Atlas)

- **Một câu ý tưởng:** **Bản đồ vùng đất Kinh Thánh chiếm trọn 100% màn hình làm sân khấu vĩnh cửu**, còn cuốn sách đang đọc là một **tập bản thảo giấy rời đặt lên mặt bản đồ** — kéo gập để ngắm trọn lịch sử, kéo mở để chìm vào dòng chữ.
- **Cấu trúc các màn hình chính:**
  - **Trang chủ (Toàn Cảnh Thế Giới Kinh Thánh):** Vào app là thấy ngay bản đồ vùng Địa Trung Hải – Cận Đông toàn màn hình với 5 hành trình đánh dấu sáng trên địa hình; bên trái (desktop) hoặc nửa dưới (mobile) là tờ danh mục nổi chứa *Đọc tiếp*, 5 cuốn minh họa và nút tra cứu 66 sách.
  - **Trang đọc sách:**
    - *Desktop:* Toàn bộ nền 100vw × 100vh là bản đồ WebGL sống động (có nút Tự chạy, chọn giả thuyết tuyến ngay trên nền bản đồ). Phía phải là **Tập Bản Thảo** rộng ~660px đặt nổi lên trên bản đồ (chứa tranh phác đầu sự kiện, tựa, lời dẫn, văn bản Kinh Thánh). Cuộn Tập Bản Thảo đến đâu, bản đồ phía sau tự động bay (pan) và vẽ tiếp đường đi đến đó. Có nút gập tờ bản thảo sang mép phải để xem trọn bản đồ 100%.
    - *Điện thoại:* Bản đồ nằm ở nửa trên, Tập Bản Thảo là **tờ kéo 3 nấc (Bottom Sheet)**: nấc thấp (25%) để xem bản đồ & chạy hành trình, nấc giữa (65%) vừa đọc vừa thấy bản đồ, nấc cao (100%) phủ kín màn hình để đọc chữ hoàn toàn sạch sẽ.
  - **Bản đồ / Hành trình cả sách:** Không tách màn riêng — chỉ cần gập Tập Bản Thảo xuống là thấy trọn bản đồ toàn sách cùng thanh 6 hồi.
- **Người dùng di chuyển thế nào:** Kéo gập/mở Tập Bản Thảo như đặt hay nhấc một cuốn sách trên mặt bản đồ; chạm trực tiếp lên bất kỳ địa danh nào trên bản đồ để nhảy thẳng tới sự kiện tương ứng trong văn bản.
- **Điểm mạnh:**
  - Tạo bản sắc cực kỳ độc đáo, không giống bất kỳ ứng dụng Kinh Thánh nào khác; biến bản đồ thành trải nghiệm sống thực sự thay vì ảnh minh họa phụ.
  - Trên điện thoại, tương tác kéo tờ bản thảo 3 nấc rất trực quan và tự nhiên với ngón cái.
- **Rủi ro:**
  - **Đụng trực tiếp ưu tiên sản phẩm & kỹ thuật:** Bản đồ WebGL chạy nền liên tục sẽ tốn pin/GPU trên thiết bị trung bình và dễ gây phân tâm khi người đọc chỉ muốn đọc Kinh Thánh yên tĩnh.
  - Với sách đứng yên một chỗ (**Lê-vi Ký** — cả 26 sự kiện ở Núi Si-na-i) hoặc **61 sách chưa có tuyến đường**, việc đặt bản đồ làm nền 100% trở nên gượng ép và trống trải.

---

## 3. Hướng được chọn & lý do

**Tôi chọn Hướng A — SÁCH MỞ ĐÔI (*"Bản Ký Sự Minh Họa"*).**

Lý do:
1. **Giữ đúng thứ bậc cốt lõi của sản phẩm:** Chữ Kinh Thánh vẫn là nhân vật chính, đứng trên mặt giấy sạch sẽ, bất động, không bị UI đè lên. Nhưng đồng thời, **Tranh vẽ phác** và **Bản đồ** được trả lại phẩm giá của một *tờ phụ bản sách mỹ thuật* (mặt trái chiếm 45% màn hình desktop), không còn bị đẩy ra lề xám hay thu nhỏ như widget.
2. **Thỏa mãn cả 3 dạng nội dung thật trong repo:**
   - Sách có hành trình dài (*Xuất Ê-díp-tô Ký, Ma-thi-ơ, Sáng-thế Ký, Ru-tơ*): Mặt trái tỏa sáng với Tranh phác + Khung Địa Đồ sống + Chú thích địa danh/nhân vật.
   - Sách đứng yên một địa điểm nhưng giàu giải thích (*Lê-vi Ký*): Mặt trái tự nhiên nâng phần **Chi Tiết (mô hình 3D / từng bước nghi lễ)** lên vị trí chính ngay cạnh văn bản Kinh Thánh.
   - 61 sách chỉ có văn bản: Mặt trái đóng lại gọn gàng, biến thành một cuốn sách đọc đơn trang đẹp mắt ở giữa màn hình — không hề bị vỡ bố cục.
3. **Thoát hoàn toàn "bóng ma dashboard" trên cả Desktop lẫn Mobile:** Desktop giảm từ 3 cột xuống **2 mặt sách mở đôi**; điện thoại bỏ hẳn thanh dock 5 nút cố định, trả lại gần 100% không gian đọc nhưng vẫn mở Bản đồ / Hành trình chỉ bằng một chạm ngón cái qua **Viên La Bàn Nổi** hoặc **Dải Địa Lý Sống**.
4. **Khớp tự nhiên với kiến trúc kỹ thuật sẵn có:** Không đòi hỏi viết lại `Journey`, schema nội dung, hay MapLibre. Bản đồ chỉ dựng một thực thể gọn trong mặt trái (hoặc khi người dùng mở Tờ Hải Đồ trên mobile), tiết kiệm GPU/pin hơn hẳn Hướng C.

---

## 4. Hệ thị giác đề xuất (Visual System)

Lấy cảm hứng từ **ấn bản sách thạch bản cổ kết hợp hải đồ hàng hải thế kỷ 19** — trang trọng, ấm áp, hữu cơ, tuyệt đối tránh cảm giác SaaS hay "mùi AI".

### 4.1. Bảng màu (Sáng & Tối — đều đạt tương phản chữ ≥ 4.5:1)

| Vai trò (Token) | Sáng — *Giấy Bông & Mực Nâu* | Tối — *Đêm Sa Mạc & Ánh Đèn Dầu* | Ghi chú & Tương phản |
|---|---|---|---|
| `--bg-desk` (Mặt bàn ngoài sách) | `#EDE7DA` | `#12100E` | Nền tĩnh bên ngoài trang sách |
| `--bg-paper` (Trang Kinh Thánh) | `#FAF6EE` | `#1A1714` | Nền đọc chính, ấm dịu, chống chói |
| `--bg-plate` (Trang tranh & phụ bản) | `#F2ECE0` | `#211D19` | Tách mặt trái/phải tự nhiên không cần viền đậm |
| `--bg-tint` (Nền nhấn nhẹ / nút phụ) | `#E8E0D0` | `#2B2620` | Trạng thái hover, thẻ lọc, nền mục lục |
| `--ink-primary` (Chữ Kinh Thánh) | `#1F1B16` | `#EFE8DC` | ~14.2:1 (sáng) / ~13.8:1 (tối) |
| `--ink-secondary` (Lời dẫn, chú thích) | `#544C41` | `#BEB4A4` | ~7.1:1 (sáng) / ~8.2:1 (tối) |
| `--ink-muted` (Số câu, nhãn phụ) | `#6E6558` | `#998F80` | ~5.0:1 (sáng) / ~5.2:1 (tối) — vượt chuẩn 4.5:1 |
| `--rubric` (Mực Son — số sự kiện, hồi) | `#A33D29` | `#E07A5F` | ~6.1:1 (sáng) / ~5.9:1 (tối) — như chữ son bản chép tay |
| `--tekhelet` (Xanh Chàm — tuyến đường) | `#23526B` | `#7CB2C7` | ~7.6:1 (sáng) / ~7.4:1 (tối) — màu chỉ áo tua (Dân 15:38) |
| `--tekhelet-soft` (Nền xanh nhạt) | `#E1EBF0` | `#1D303A` | Nền trạng thái chọn giả thuyết / thẻ bản đồ |
| `--pillar-fire` (Vàng Trụ Lửa — vị trí hiện tại) | `#C4731C` | `#E89B42` | Điểm dừng hành trình, tiến độ đang đọc |
| `--mark-gold` (Đánh dấu câu: Vàng mật) | `#F6E2A2` | `#46391A` | Viền dưới nhẹ `#C89422` / `#B88B2E` |
| `--mark-sage` (Đánh dấu câu: Ô-liu) | `#DDEBD7` | `#243625` | Tùy chọn màu tô câu thứ 2 |
| `--mark-rose` (Đánh dấu câu: Đất nung) | `#F4DDD6` | `#3D2622` | Tùy chọn màu tô câu thứ 3 |
| `--rule` (Nét kẻ mảnh) | `#DDD4C3` | `#312B25` | Đường phân đoạn, gạch dưới mềm |
| `--rule-strong` (Nét kẻ nhấn / gáy) | `#BBAE98` | `#4D443A` | Đường đôi đầu chương, viền khung bản khắc |
| `--map-sea` / `--map-land` (Bản đồ) | `#D4E1E6` / `#EAE1CE` | `#1A2730` / `#2A251F` | Địa hình dịu để nổi tuyến Xanh Chàm & Trụ Lửa |
| `--status-warn` (Mất mạng / Lỗi tải) | `#9E472A` trên `#F9EAE4` | `#F09A7E` trên `#36211B` | Rõ ràng, không gắt |
| `--status-ok` (Sẵn sàng offline) | `#2A6E4B` trên `#E2F0E8` | `#78C79B` trên `#1B3126` | Tinh tế, đồng bộ bảng màu đất |

### 4.2. Phông chữ hỗ trợ tiếng Việt

- **Chữ có chân (Hiển thị & Đọc Kinh Thánh): `Literata`** (Variable font với trục *Optical Size* `opsz: 7..72`, tự host như repo đang dùng).
  - *Vì sao giữ và nâng tầm `Literata`:* Được thiết kế chuyên biệt cho đọc sách dài; bộ dấu ghép tiếng Việt (`ự`, `ễ`, `ở`, `ắ`, `ồ`) cao thoáng, không dính chữ, không bị cắt đầu ở mọi cỡ chữ. Ở cỡ lớn (`opsz: 72`), nét thanh–đậm mở ra rất sắc sảo, sang trọng như bản in cổ điển.
  - *Bổ trợ:* Cho phép chuyển sang chữ không chân `Be Vietnam Pro` trong cài đặt `Aa` với người dùng thích đọc không chân trên điện thoại.
- **Chữ không chân (Giao diện, nhãn bản đồ, số mục): `Be Vietnam Pro`** (tự host).
  - Thiết kế riêng cho tỷ lệ dấu tiếng Việt ở cỡ nhỏ (`11px–14px`), chữ in hoa có giãn chữ (`letter-spacing: 0.12em–0.18em`) cực kỳ dễ đọc cho các nhãn như `PHẦN III · RA KHỎI AI CẬP`, `BỜ ĐÔNG VỊNH SUEZ`.
- **Xử lý tên riêng dài có gạch nối (`Xuất Ê-díp-tô Ký`, `Phi-Ha-hi-rốt`, `Ba-anh-Sê-phôn`):**
  - Không bao giờ dùng `text-transform: uppercase` cho tên riêng có gạch nối dài trong không gian hẹp.
  - Dùng `text-wrap: balance` cho tiêu đề, `overflow-wrap: break-word`, và `font-variant-numeric: tabular-nums` cho số sự kiện `21 / 34`, tọa độ và số câu.

### 4.3. Thang cỡ chữ (Type Scale)

| Cấp bậc | Font & Trọng lượng | Desktop | Điện thoại | Line-height | Ghi chú |
|---|---|---|---|---|---|
| Display Hero (Trang chủ) | Literata 600 | `64px` (`4rem`) | `40px` (`2.5rem`) | `1.02` | Tracking `-0.03em`, dòng nhấn in nghiêng 400 |
| Event Title (Tên sự kiện) | Literata 650 | `36px` (`2.25rem`) | `28px` (`1.75rem`) | `1.16` | Đủ cao cho dấu chồng tiếng Việt |
| Section / Book Title | Literata 600 | `24px` (`1.5rem`) | `21px` (`1.3125rem`) | `1.25` | Tiêu đề hồi, tên sách trên thẻ |
| Lede (Lời dẫn sự kiện) | Literata Italic 400 | `18.5px` (`1.15rem`) | `17px` (`1.0625rem`) | `1.62` | Màu `--ink-secondary` |
| **Scripture Body (Mức mặc định 3/5)** | Literata 400 | `18.5px` (`1.156rem`) | `17.5px` (`1.094rem`) | **`1.85`** | 5 mức: `15.5 / 17 / 18.5 / 20.5 / 23px`. Giãn dòng rộng rãi chống dính dấu! |
| Verse Number (Số câu) | Be Vietnam Pro 600 | `11.5px` | `11px` | `1` | Màu `--rubric`, nâng nhẹ `vertical-align: 0.35em`, tách `margin-right: 0.25em` |
| UI Label / Meta | Be Vietnam Pro 500 | `13.5px` | `13px` | `1.45` | Nút, tên nhân vật, địa danh phụ |
| Micro Kicker (Nhãn hồi, mục) | Be Vietnam Pro 700 | `11px` | `10.5px` | `1.4` | In hoa, tracking `0.16em`, màu `--rubric` hoặc `--ink-muted` |

### 4.4. Khoảng cách, Bo góc & Ngôn ngữ Nét vẽ

- **Hệ khoảng cách (4px base):** `4, 8, 12, 16, 24, 32, 48, 64px`.
  - Lề trang Kinh Thánh (desktop): tối thiểu `48px–72px` hai bên mặt phải; tối đa `62ch` bề rộng dòng chữ.
  - Vùng chạm tối thiểu (mobile & desktop): `44px × 44px` cho mọi nút bấm, liên kết nhân vật, nút chuyển sự kiện.
- **Bo góc (Sắc nét kiểu ấn phẩm — bỏ bo tròn 14px–18px kiểu SaaS):**
  - Tranh vẽ phác & Bản đồ trong mặt trái: `2px` (có đường chỉ kép `inset 6px` mảnh gợi bản khắc trên giấy).
  - Nút bấm, hộp tìm kiếm, bảng tùy chọn `Aa`: `6px`.
  - Thẻ sách ở trang chủ: `4px`.
  - Viên La Bàn Nổi (mobile), chấm mốc hành trình, nút Phát/Dừng: `999px` (hình tròn hữu cơ như la bàn và con dấu).
- **Nét vẽ & Cấu trúc giấy:**
  - Đường kẻ chia mục dùng **nét đôi ấn phẩm** (`1.5px solid --ink-primary` kèm `1px solid --rule-strong` cách 3px) ở tiêu đề mục lớn.
  - Gáy sách giữa mặt trái và mặt phải (desktop) dùng bóng tuyến tính siêu mảnh rộng `24px`, độ đục `0.06` (sáng) / `0.28` (tối).
  - Tranh SVG giữ nét vẽ mực run tay (`stroke-linecap: round`, `stroke-linejoin: round`), dùng đúng màu mực `--ink-primary` (hoặc `--sketch-ink`), nhấn màu tiết chế bằng Xanh Chàm, Vàng Trụ Lửa và Son Đất. Nhân vật thánh (Chúa Giê-xu trong Ma-thi-ơ) vẽ tối giản, trang nghiêm với vầng sáng mảnh, không hoạt họa hóa.

---

## 5. Nguyên tắc chuyển động (Motion Principles)

Mọi chuyển động đều có **ý nghĩa kể chuyện** và tuyệt đối không gây xao nhãng lúc đang đọc văn bản Kinh Thánh:

1. **Mực thấm giấy, không trượt bật kiểu ứng dụng thương mại:** Khi đổi sự kiện, chữ tiêu đề, địa danh và chú thích ở mặt trái chuyển bằng *ink-fade* ngắn (`280ms`, `cubic-bezier(0.22, 0.8, 0.28, 1)`, dịch chuyển dọc chỉ `4px`), không nảy lò xo (`spring bounce`).
2. **Đường hành trình tự vẽ theo nhịp cuộn:** Khi người đọc cuộn từ sự kiện `i-1` sang `i`, tuyến xanh chàm trên bản đồ vẽ liền mạch theo `Journey.progress`, còn đốm Trụ Lửa di chuyển mượt tới địa danh mới. Khi chuyển giữa *Tuyến phía nam* và *Tuyến Ả Rập*, tuyến cũ mờ xuống thành nét đứt, tuyến mới đậm lên thành nét liền (`360ms`).
3. **Nét vẽ phác sống nhẹ rồi lắng yên:** Khi sự kiện mới bước vào mặt trái, nét mực SVG vẽ ra êm ái (`~600ms`), sau đó chỉ giữ chuyển động lặp cực khẽ (ánh lửa nhấp nháy, sóng lay nhẹ) rồi **dừng/giảm hẳn** nếu thiết bị yếu hoặc bật tiết kiệm dữ liệu.
4. **Thanh công cụ điện thoại lùi lại khi đọc:** Khi cuộn xuống quá 60px trên điện thoại, thanh trên nhẹ nhàng trượt lên ẩn đi (`220ms`), Viên La Bàn Nổi hạ độ đục xuống `0.55` để trang chữ hoàn toàn tĩnh lặng; vuốt ngược lên nhẹ hoặc chạm vào mép trên là hiện lại ngay.
5. **Tôn trọng `prefers-reduced-motion: reduce`:** Tắt toàn bộ nét vẽ động, hạt WebGL, rung mực (`boilFps = 0`), và chuyển mọi chuyển cảnh sang đổi trạng thái tức thì hoặc mờ dần `120ms`.

---

## 6. Phủ đầy đủ các màn hình & trạng thái (BRIEF mục 6)

Ngoài 4 bản phác thảo HTML trực quan, hệ thống Sách Mở Đôi xử lý nhất quán mọi trạng thái phụ:

- **Mở đầu sách (Book Title Spread):** Khi ở đầu sách (`depth = 0`), mặt phải hiển thị trang tựa ấn phẩm (tên sách lớn, lời giới thiệu, số hồi, số sự kiện, nút *Bắt đầu đọc* / *Đọc tiếp*), còn mặt trái hiển thị **bản đồ toàn tuyến của sách + tranh bìa**. Vừa cuộn xuống là mặt phải vào ngay Sự kiện 1.
- **Sách chưa có minh họa (61 sách còn lại):** Mặt trái tự động thu lại; Trang Kinh Thánh đứng giữa màn hình (`max-width: 720px`) với đầy đủ bộ chọn chương (thay cho thanh hồi), bản dịch, tìm kiếm `⌘K`, đánh dấu câu, tùy chọn `Aa`, kèm một dòng ghi chú lịch sự ở đầu sách: *"Phần minh họa và bản đồ cho sách này đang được biên soạn — bạn vẫn có thể đọc trọn văn bản."*
- **Đánh dấu câu (Highlight) & Thao tác câu:** Chạm một câu (hoặc bôi đen) hiện thanh nổi mảnh ngay trên câu đó gồm 3 chấm màu mực (Vàng mật / Ô-liu / Đất nung), *Chép* (kèm trích dẫn `Xuất 14:13–14`), và *Chia sẻ liên kết*.
- **Tìm kiếm `⌘K` (Command Palette):** Hộp nổi ở giữa (desktop) hoặc trượt từ trên (mobile), gõ không dấu (`"bien do"`, `"moi se"`, `"14:21"`), phân nhóm rõ: *Sự kiện · Địa danh · Nhân vật · Câu Kinh Thánh · Sách*.
- **Hồ sơ Nhân vật & Địa danh:** Bấm tên nhân vật (vd *Môi-se*) hoặc địa danh (vd *Bờ đông vịnh Suez*) trong chú thích bản khắc mở **Phiếu Thư Viện (Popover / Bottom Sheet)** hiện mô tả ngắn, tên gọi ở bản dịch khác, độ chắc chắn địa lý, và danh sách nhanh các sự kiện liên quan trong sách để nhảy tới.
- **Tùy chọn hiển thị (`Aa`) & Chọn bản dịch:** Popover gọn bám theo dòng đầu trang (desktop) hoặc Bottom Sheet (mobile): Ngôn ngữ (Việt/Anh), Sáng/Tối/Tự động, 5 mức cỡ chữ đọc có thanh trượt bước, Có chân / Không chân. Chọn bản dịch hiển thị rõ bản đi kèm offline (`TT1925`, `KJV`) tách biệt với bản trực tuyến (`YouVersion`).
- **Trạng thái hệ thống (Đang tải / Lỗi bản dịch / Offline / Có bản mới / 404):**
  - *Đang tải bản dịch:* Một dải mực mảnh 2px chạy ngay dưới dòng đầu trang + nhãn nhỏ *"Đang tải bản dịch… (4/40)"*, không chặn văn bản đang đọc.
  - *Lỗi tải / Giới hạn lượt gọi:* Dải thông báo ấm màu đất nung ngay đầu trang chữ nêu rõ đang dùng tạm bản có sẵn (`TT1925` / `KJV`) + nút *Thử lại* (không tự lặp yêu cầu).
  - *Sẵn sàng offline / Mất mạng / Có bản mới:* Một **thẻ tem giấy nhỏ (toast)** nổi góc dưới trái (trên Viên La Bàn ở mobile), tự ẩn với thông báo thường và giữ nút *Tải lại* khi có phiên bản PWA mới.
  - *Trang 404:* Trình bày như một **trang bản đồ bị rách / địa danh chưa tìm thấy** với hình phác chiếc la bàn nhỏ, nút quay về Kệ sách và ô tìm kiếm nhanh.

---

## 7. Năm điều muốn chủ tọa (Claude) đặc biệt lưu ý

1. **Khóa chặt nguyên tắc "2 mặt, không 3 cột" trên Desktop:** Rất dễ có cám dỗ giữ lại cột sợi chỉ hành trình 34 mốc bên trái vì nó đã có sẵn trong code (`Thread.svelte`). Đề nghị **dứt khoát bỏ ray dọc bên trái** khỏi màn hình đọc chính, chuyển vai trò điều hướng 34 mốc sang **sợi chỉ tiến trình 2px ở chân trang + Tờ Hải Đồ / Mục lục Hành trình** khi cần. Chỉ khi bỏ hẳn cột thứ ba, ứng dụng mới thật sự hóa thành một cuốn sách chứ không còn là dashboard.
2. **Tránh nhồi nhét quá nhiều tương tác lên mặt trái (Trang Thị Giác):** Mặt trái trong Sách Mở Đôi chỉ nên có đúng 3 lớp có thứ bậc rõ ràng: **(1) Tranh vẽ phác lớn** là chủ đạo, **(2) Khung Địa Đồ sống** nằm gọn bên dưới đủ nhìn ra lộ trình, **(3) Chú thích bản khắc** (địa danh, giả thuyết tuyến, nhân vật). Không đặt nút `Tiếp theo / Trước` to đùng vào mặt trái như bản cũ — việc lật sự kiện thuộc về dòng đọc của mặt phải và bàn phím (`←/→`).
3. **Thống nhất với `codex` về trải nghiệm sự kiện dài nhiều chương & cuộn đồng bộ:** Trong Xuất Ê-díp-tô Ký có sự kiện gộp 7 chương (Xuất 25–31) dài hàng trăm câu. Cần bàn kỹ ở Vòng 2 cách `Reader` cuộn liên tục giữa các sự kiện trên mặt phải: nên giữ cuộn liền mạch cả cuốn như hiện tại, hay cuộn theo từng sự kiện có trang ngắt nhẹ? Với Sách Mở Đôi, cuộn liền mạch vẫn tuyệt vời miễn là mỗi sự kiện có khoảng thở đầu chương đủ sâu để người đọc cảm nhận khoảnh khắc "lật bản khắc" ở mặt trái.
4. **Hành vi tự ẩn thanh trên & Viên La Bàn Nổi trên điện thoại (390px):** Phải kiểm tra kỹ tính dễ tiếp cận (a11y) và xung đột cử chỉ với Safari iOS / Chrome Android (thanh địa chỉ trình duyệt và vùng vuốt Home Indicator). Viên La Bàn Nổi cần đặt cao hơn `env(safe-area-inset-bottom)` ít nhất `16px`, kích thước chạm ≥ `48px`, và luôn có thể gọi lại thanh trên bằng một cú chạm nhẹ vào giữa hoặc vuốt lên.
5. **Chăm chút chế độ Tối ("Ánh Đèn Dầu") cho cả tranh SVG và bản đồ MapLibre:** Chế độ tối chỉ đẹp khi **màu đất ấm (`#1A1714`)** đi xuyên suốt từ nền giấy, nền tranh SVG (`#211D19`), đến style bản đồ MapLibre (`#1A2730` biển / `#2A251F` đất). Đừng để bản đồ hay khung tranh sáng gắt nổi cộm lên khỏi nền tối.

---

## 8. Danh sách phác thảo đính kèm

Mỗi file HTML hoàn toàn tự chứa (CSS & SVG nội tuyến, không JS ngoài, không ảnh ngoài, chỉ dùng Google Fonts `Literata` & `Be Vietnam Pro`) và có **nút chuyển Sáng / Tối thuần CSS** ngay trên thanh tiêu đề trưng bày để chủ tọa xem trực tiếp cả hai giao diện:

1. `sketch-home.html` — **Trang chủ & Thư viện** (Desktop 1440px và Điện thoại 390px cạnh nhau): Bàn đọc mở đầu + Hải đồ 5 hành trình, 5 ấn bản minh họa với 5 tranh SVG phác tay, và Mục lục 66 sách.
2. `sketch-reading.html` — **Đang đọc một sự kiện** (Desktop 1440px và Điện thoại 390px cạnh nhau): Xuất Ê-díp-tô Ký, Sự kiện 21 *"Vượt Biển Đỏ"* (Xuất 14:1–31), văn bản thật 1925, Sách Mở Đôi trên desktop và trang cuộn không thanh đáy trên mobile, kèm trạng thái tô sáng đánh dấu câu.
3. `sketch-journey.html` — **Tờ Hải Đồ Hành Trình toàn sách** (Desktop 1440px và Điện thoại 390px cạnh nhau): Toàn cảnh Xuất Ê-díp-tô Ký (34 sự kiện, 6 hồi), so sánh 2 giả thuyết tuyến đường (*Tuyến phía nam* vs *Tuyến Ả Rập*), ký hiệu độ chắc chắn địa danh, thước tự chạy hành trình.
4. `sketch-plate.html` — **Màn "linh hồn" — Bàn Soi Bản Khắc, Chi Tiết & Đọc Ban Đêm** (mặc định Chế độ Tối *"Ánh Đèn Dầu"*, chuyển được sang Sáng; Desktop 1440px và Điện thoại 390px): Chế độ **Chi tiết** nhiều bước của Lê-vi Ký (mô hình Đền Tạm có nhãn chỉ trực tiếp), kết hợp xem nhanh Sách Mở Đôi ban đêm, Phiếu Hồ Sơ Nhân Vật (*Môi-se*), và hộp Tìm kiếm `⌘K`.
