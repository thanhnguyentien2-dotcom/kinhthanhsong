# Đọc chéo thiết kế vòng 1 — Codex nhận xét bài AGY

## 1. Những điểm AGY đúng mà tôi bỏ sót

- **Vầng sáng mặt trời sai vị trí.** Trong `desk-exod.png` và `phone-exod.png`, mặt trời nằm bên trái nhưng quầng sáng nằm bên phải kim tự tháp. Lỗi nhỏ nhưng làm giảm chất lượng tranh vẽ tay, vốn là điểm thu hút chủ lực.
- **Hai lỗi hình học trên điện thoại.** Vòng tròn trang trí biến thành hình bầu dục dài (`phone-home.png`), chấm tiến trình màu cam bị cắt mất nửa trên (`phone-exod.png`). Cả hai khiến giao diện có cảm giác chưa hoàn thiện.
- **Sọc dọc trên nền đọc.** Tôi đã đề xuất đổi bảng màu ban đêm nhưng bỏ sót lưới sọc 48 px. Nên bỏ để giảm nhiễu thị giác khi đọc lâu.
- **Thông báo ngoại tuyến xuất hiện quá sớm.** `desk-home.png` cho thấy thông báo kỹ thuật cạnh tranh với lời mời bắt đầu đọc ngay lần đầu vào ứng dụng.
- **Biểu tượng ⓘ trên bản đồ nhỏ.** Một biểu tượng trông có thể tương tác nhưng không thực hiện đúng chức năng người dùng kỳ vọng dễ tạo cảm giác ứng dụng bị lỗi.

## 2. Những điểm tôi không đồng ý

**Thu nhỏ tiêu đề trang chủ xuống tối đa 48 px trên máy tính.** `desk-home.png` cho thấy kiểu chữ lớn là thành phần tạo bản sắc mạnh nhất. Tôi giữ đề xuất 64–80 px, tối đa hai dòng, đồng thời giảm khoảng trắng và lời giới thiệu. Cần giữ cảm giác mở một cuốn sách đẹp.

**Thay hoàn toàn thẻ Đọc tiếp màu kem bằng nền tối.** Trong `phone-home.png`, đây là thành phần dễ nhận ra nhất. Tôi đồng ý bỏ quầng sáng, nhưng muốn giữ tương phản mạnh cho hành động chính. Nên thử hai phương án với người đọc trước khi quyết định.

**Khẳng định chỉ cần mở bản đồ là mất vị trí đọc.** `src/lib/features/workspace/Workspace.svelte:151–152,347` cho thấy mở bản đồ mặc định dùng sự kiện hiện tại. Rủi ro xảy ra khi chuyển sự kiện trong lúc khám phá. Phân biệt hai tình huống giúp viết đúng phép thử.

**Chẩn đoán tìm khác sách gây `NaN` đã lỗi thời.** Mã hiện tại có nhánh xử lý `reference` tại `Workspace.svelte:225–229` và nhận diện sách đích tại `src/lib/features/search/search.ts:93–124`. Nhận xét cũ của tôi về `parseRef()` cũng cần cập nhật. Điểm nghẽn vẫn còn ở `src/lib/content/page.server.ts:8–9`, nơi sách thiếu minh họa trả về 404.

**Thêm hướng la bàn và số kilômét vào dòng chuyển chặng.** `desk-exod.png` đã ghi “A whole region”. Với địa điểm chỉ xác định được một vùng, con số khoảng cách dễ tạo cảm giác chính xác quá mức. Tôi ưu tiên tên chặng và mức độ chắc chắn, dành khoảng cách ước lượng cho bản đồ chi tiết.

## 3. Điểm số sau đọc chéo

| Tiêu chí | Trước | Sau | Lý do |
|---|---:|---:|---|
| Thu hút | 8 | **7,5** | Tranh có lỗi ánh sáng, trang chủ chưa phô diễn lợi thế minh họa. |
| Dễ nhìn | 7 | **6,5** | Sọc nền, hình trang trí méo và tiến trình bị cắt. |
| Dễ sử dụng | 5 | **5** | Tìm khác sách đã tiến bộ trong mã, nhưng khả năng mở sách và giữ vị trí vẫn cần kiểm chứng. |
| **Trung bình** | **6,7** | **6,3** | |

Điểm điều chỉnh dựa trên bốn ảnh hiện có và mã nguồn, chưa có thử nghiệm người dùng.

## 4. Danh sách hợp nhất 10 ưu tiên vòng 2

| # | Việc | Lý do | Phép thử nghiệm thu |
|---|---|---|---|
| 1 | **Mở đủ 66 sách** | Loại bỏ ngõ cụt lớn nhất | 66/66 sách mở được chương 1 trên bản thường và compact, không có lỗi 404. |
| 2 | **Tìm sách và câu ngay màn đầu** | Rút ngắn đường đến nội dung | Không cuộn vẫn thấy ô tìm; `dan so` mở Dân Số, từ Xuất tìm `Giăng 3:16` mở đúng câu. |
| 3 | **Tách bìa khỏi trang đọc** | Đưa Kinh Thánh vào tầm mắt | Mở sự kiện 21 thấy trọn tranh và ≥3 dòng Kinh Thánh trên 1440×900, 1440×779 và 390×844. |
| 4 | **Lưu vị trí theo câu** | Duy trì thói quen đọc | Xuất 14:21 vẫn trong vùng nhìn sau Đọc tiếp, đổi bản dịch, tăng hai cỡ chữ và tải lại. |
| 5 | **Tách trạng thái xem bản đồ** | Khám phá không mất chỗ | Xem sự kiện 22 rồi đóng vẫn ở Xuất 14:21; chọn Đọc từ đây rồi Back một lần trở về đúng câu. |
| 6 | **Tinh gọn điện thoại** | Tăng diện tích đọc | Đầu trang 48 px, không thanh đáy che chữ, vùng chạm ≥44 px, đổi sách trong ≤2 lần chạm với sách hiện sẵn. |
| 7 | **Thay chấm bằng mục lục theo hồi** | Nhận biết vị trí và đích đến | Cả 34 sự kiện có tên và tham chiếu khi mở hồi, hàng cao ≥44 px, chọn được bằng bàn phím. |
| 8 | **Đưa minh họa lên trang chủ** | Thể hiện ngay nét riêng | Cả hai kích thước màn hình thấy ô tìm, hành động chính và ít nhất một tranh hoàn chỉnh trước khi cuộn. |
| 9 | **Tinh gọn cột bản đồ** | Làm rõ giá trị địa lý | Hai tuyến hiện cạnh nhau khi có, mức chắc chắn luôn thấy, không còn nút giả, Tự chạy chỉ xuất hiện trong hải đồ. |
| 10 | **Hoàn thiện thị giác ban đêm** | Giảm nhiễu và tăng độ tinh tế | Chữ thường tương phản ≥4,5:1, không sọc nền, không quầng sáng lệch, không hình méo hoặc tiến trình bị cắt trên cả bốn màn mẫu. |

**Khuyến nghị chốt:** Hoàn thành năm việc đầu trước khi đầu tư thêm hiệu ứng chuyển cảnh, hoạt họa hoặc thông tin địa lý mở rộng. Giá trị cốt lõi của vòng 2 là mở đúng câu, đọc thoải mái và khám phá mà vẫn giữ được chỗ.