### 1. Bảng chấm điểm (thang 1–10)

| Phương án | Hấp dẫn | Không làm phiền | Trang nghiêm | Điện thoại | Dễ đưa vào app | TB |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Sonnet A** (Đi trên dòng) | 6 | 2 | 5 | 4 | 3 | **4.0** |
| **Sonnet B** (Thang số câu) | 6 | 8 | 7 | 6 | 6 | **6.6** |
| **Codex A** (Theo cuộn) | 8 | 6 | 8 | 6 | 4 | **6.4** |
| **Codex B** (Từng câu) | 6 | 9 | 9 | 8 | 8 | **8.0** |
| **AGY A** (Đàn sẻ) | 9 | 6 | 8 | 6 | 6 | **7.0** |
| **AGY B** (Hoa huệ & 1 sẻ) | 8 | 9 | 9 | 9 | 8 | **8.6** |

### 2. Phương án tốt nhất tổng thể: AGY B (bám sát: Codex B)

**AGY B** thắng tổng thể vì giải đúng bài toán đọc Kinh Thánh thực tế:
- **Giữ nguyên mạch văn xuôi** theo đoạn như sách in, không phải tách rời từng câu để chừa hành lang chạy như Codex A hay chấp nhận đè chữ như Sonnet A.
- **Nhân vật có chỗ đứng rõ ràng**: chú sẻ chỉ trượt nhẹ dọc lề trái (tốn `34px` trên 390px, giữ cột chữ rộng thoáng hơn hẳn Codex và Sonnet B), còn hoa huệ nở ở cuối đoạn đã đọc vừa đẹp như hoa văn sách cổ (*fleuron*) vừa báo tiến độ đọc tự nhiên.
- **Nhẹ và dễ mở rộng**: không dùng SVG filter động, tự ngủ `requestAnimationFrame` khi dừng. Khung "1 sinh vật đồng hành lề trái + 1 họa tiết nở cuối đoạn" có thể tổng quát cho mọi chương chỉ bằng một bộ khoảng 10–12 motif theo sách hoặc nhóm sách.

**Codex B** xếp ngay sau nhờ nét vẽ màu nước đẹp nhất, mã cực gọn (247 dòng) và `IntersectionObserver` rất êm, nhưng kém hơn ở phần giữ dư khoảng đệm của Mode A và ít sức gợi hơn AGY B.

### 3. Đề xuất bản lai

Kết hợp **bố cục AGY B + lõi nhẹ của Codex B + trạng thái nghỉ của Sonnet B**:
- Giữ trang văn xuôi, hoa văn nở cuối đoạn và một nhân vật đồng hành đi dọc lề trái của **AGY B**.
- Dùng `IntersectionObserver` theo đoạn/câu của **Codex B** và thêm tư thế nằm nghỉ khi người đọc dừng quá 1–2 giây như **Sonnet B** (nhưng tắt hẳn vòng lặp sau khi đã nghỉ).
- Không chạy giữa các dòng chữ thường nhật; chỉ gắn tối đa 1 khoảnh khắc ngắn cho vài chương tiêu biểu (như chim bay lên ở Ma-thi-ơ 6:26 hay người chăn vác chiên ở Lu-ca 15:5–6), chạy một lần trong khoảng trống giữa các đoạn.

### 4. Lỗi cụ thể cần sửa

- **[nhan-vat-sonnet.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/nhan-vat-sonnet.html)**:
  - Thiếu `fill="currentColor"` trên SVG (chỉ đặt `color`), làm toàn bộ thú ở cả A và B bị đen kịt thay vì tông sepia/màu nước.
  - Mode A đặt `y = l.bottom + 12` khiến thú đè thẳng lên chữ và dấu tiếng Việt (thấy rõ ở câu 17 trong [nhan-vat-sonnet-A-desk.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/shots/nhan-vat-sonnet-A-desk.png) và câu 13 bản phone).
  - Mode B ẩn `.v .n` nhưng đặt số câu `.lab` trong `#layer`; khi tắt nhân vật hoặc bật `prefers-reduced-motion`, **số câu biến mất hoàn toàn**.
  - `requestAnimationFrame` chạy vô hạn cả khi đứng yên; `ResizeObserver` không gọi lại `measure()`.
- **[nhan-vat-codex.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/nhan-vat-codex.html)**:
  - Mode A ép mỗi câu có `padding-top: 32px` làm vỡ đoạn văn; sau câu 6 chiên lại tách khỏi người chăn và chạy tiếp suốt dụ ngôn đồng bạc, con hoang đàng (câu 8–32), lệch nội dung.
  - Mode B vẫn giữ `padding-inline: 56px 30px` và `padding-top: 32px` của Mode A dù không dùng, làm hẹp chữ trên 390px và không thu gọn lại khi tắt nhân vật.
  - Đặt `filter="url(#wash)"` (`feTurbulence`) lên SVG đang animate dễ tụt fps trên điện thoại.
- **[nhan-vat-agy.html](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/nhan-vat-agy.html)**:
  - Mode A hardcode nửa bề rộng chữ tiêu đề phân đoạn là `88px`, khiến chim sẻ đậu đè lên dòng *"CHIM TRỜI VÀ HOA HUỆ NGOÀI ĐỒNG"* trên điện thoại ([nhan-vat-agy-A-phone.png](file:///Users/thanh/Work/kinh-thanh-song/docs/improve/ideas/demos/shots/nhan-vat-agy-A-phone.png)); điểm đậu `topLine.top + 3` hơi sát dấu chữ dòng đầu.
  - Mode B neo chim ở lề trái theo dòng đầu của câu, nên khi câu bắt đầu ở cuối dòng (như câu 26) vị trí chim trông hơi lệch; ẩn/hiện `.lily-slot` bằng `display` có thể làm nhảy dòng cuối đoạn. Thiếu ảnh chụp `nhan-vat-agy-B-desk.png`.

### 5. Ý kiến thẳng: có nên đưa vào app và bật mặc định không?

**Có nên đưa, nhưng chỉ theo hướng tiết chế kiểu bản lai (lề + hoa văn cuối đoạn), không nên làm đàn nhân vật chạy giữa các dòng chữ.** Tiếng Việt có nhiều dấu chồng tầng, khoảng trống giữa các dòng quá hẹp; bất kỳ chuyển động nào cắt ngang cột chữ đều sớm gây mỏi mắt khi đọc dài.

**Nên tắt mặc định (để người đọc tự bật)**, kèm một gợi ý nhỏ một lần trong mục tùy chỉnh đọc (kiểu *"Họa tiết đồng hành"*). Người mở Kinh Thánh cần sự tĩnh lặng và trang nghiêm ngay lập tức; một lớp trang trí giàu cảm xúc sẽ tạo thiện cảm lớn khi là lựa chọn chủ động, thay vì tự chuyển động rồi khiến người đọc khó tính phải tìm cách tắt.
