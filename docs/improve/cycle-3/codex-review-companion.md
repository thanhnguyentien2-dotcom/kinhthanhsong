# Review — Nhân vật đồng hành

**Kết luận: CẦN SỬA.** Có lỗi định vị ảnh hưởng trực tiếp đến việc đọc và hiển thị khoảnh khắc.

## 🔴 Nghiêm trọng

1. **Xác định sai câu đang đọc trên màn hình dọc và ngang.**  
   `controller.ts:248–262` — `rootMargin: '-32% 0px -64% 0px'` dùng phần trăm tính theo **chiều rộng** vùng quan sát theo [đặc tả W3C](https://www.w3.org/TR/intersection-observer/#intersectionobserver-root-intersection-rectangle). Trên màn hình 390×844, dải quan sát có thể trải từ y≈125 đến y≈594. `Math.max(...live)` sẽ chọn câu gần cuối dải. Trên màn hình ngang, dải có thể co hết.  
   **Sửa:** Tính margin bằng pixel theo chiều cao thực tế, đồng bộ với `lineY()` của Reader và PlainBook, tạo lại observer khi kích thước thay đổi.

2. **Hoạt cảnh bay đè lên chữ và số câu.**  
   `controller.ts:164–167, 191–199, 206–214`; `Companion.svelte:101–104` — Khi thiếu khoảng trống giữa đoạn, sân khấu chuyển sang lề rộng khoảng 18px trên điện thoại. Chim thứ tư vẫn bay ngang thêm 48px, người chăn dịch phải 8px, trong khi `overflow: visible`. Ma-thi-ơ 6 là trường hợp cụ thể vì cả chương thuộc một sự kiện.  
   **Sửa:** Giới hạn toàn bộ quỹ đạo trong vùng trống đã đo, thu nhỏ hoặc bỏ hoạt cảnh nếu thiếu chỗ.

## 🟠 Vừa

3. **Chim và hoa lệch vị trí sau khi đổi cỡ chữ hoặc phông chữ.**  
   `Companion.svelte:21–35`; `controller.ts:133–140, 277–280` — Effect không theo dõi `readingSize` và `readingFont`. Khi resize cũng chỉ đặt lại chim, hoa giữ tọa độ cũ. Nếu câu hiện tại không đổi, observer không gọi lại `place()`.  
   **Sửa:** Theo dõi hai tùy chọn, dùng `ResizeObserver` cho vùng nội dung và đo lại hoặc xóa hoa cũ.

4. **Hoạt cảnh Lu-ca 15:5–6 chạy ngoài màn hình.**  
   `PlainBook.svelte:240–245, 317`; `controller.ts:156–163, 242–245` — Cả 32 câu nằm trong một `<p>`. Khoảng cách 48px trước thanh chuyển chương khiến người chăn xuất hiện sau câu 32, khi người đọc đang ở câu 5–6. Khoảnh khắc vẫn bị đánh dấu đã phát.  
   **Sửa:** Kiểm tra sân khấu có gần câu và nằm trong viewport trước khi phát hoặc ghi nhận `played`.

## 🟡 Nhỏ

5. **Khoảnh khắc không phát lại khi mở lại sách qua SPA.**  
   `controller.ts:23, 242–245` — `played` tồn tại cấp module suốt phiên JavaScript.  
   **Sửa:** Giới hạn tập này theo vòng đời trang sách.

6. **Ép trình duyệt tính lại layout khi cuộn nhanh.**  
   `controller.ts:103–109, 124–141` — Đọc `offsetWidth` ngay sau khi ghi style, rồi xen kẽ đo và thêm hoa.  
   **Sửa:** Gom phép đo trước khi cập nhật DOM, tránh ép layout cho mỗi lần nhảy câu.

**Các điểm đạt:** Mặc định tắt, có lưu lựa chọn, DOM được khởi tạo trong `$effect`, có cleanup observer/listener/timer, hỗ trợ giảm chuyển động và `aria-hidden`, không có vòng rAF vô hạn.

Cả **4/4 kiểm thử** `moments.test.ts` đều qua. Review tĩnh, chưa kiểm chứng trực tiếp trên trình duyệt. Không sửa file.