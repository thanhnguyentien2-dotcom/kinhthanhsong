# Chấm chéo 3 demo hoạt hình Kinh Thánh

**Biển rẽ thắng về nghệ thuật, Ru-tơ thắng về trải nghiệm đọc, Bản đồ sống thắng về giá trị học Kinh Thánh.**

Mình đã đối chiếu `SPEC.md`, mã HTML của cả ba demo và ảnh chụp desktop/mobile. Điểm hiệu năng là đánh giá từ mã, chưa đo FPS trên điện thoại thật.

## 1. Bảng điểm

Thang 1–10, càng cao càng tốt. Riêng chi phí, **10 là ít tốn công nhất**.

| Demo | Hấp dẫn | Phục vụ đọc | Trang nghiêm | Điện thoại | Chi phí | TB |
|---|---:|---:|---:|---:|---:|---:|
| Biển rẽ A · Cuộn | **10** | 8 | 9 | 7 | 7 | **8,2** |
| Biển rẽ B · Từng câu | 9 | 7 | 9 | 7 | 7 | 7,8 |
| Ru-tơ A · Toàn cảnh | 8 | 6 | 8 | 7 | 6 | 7,0 |
| Ru-tơ B · Tranh lề | 7 | **9** | **10** | **9** | **9** | **8,8** |
| Bản đồ A · Cuộn | 8 | 7 | 9 | 7 | 6 | 7,4 |
| Bản đồ B · Từng chặng | 9 | 9 | 9 | 8 | 5 | **8,0** |

## 2. Chọn phương án nào?

### Biển rẽ — Chọn A

Đây là demo có chất lượng mỹ thuật tốt nhất. Vách nước, ánh trăng, phối cảnh và đoàn người tạo được cảm giác kỳ vĩ, phù hợp với Xuất 14.

A cho người đọc kiểm soát thời gian. Dừng đọc thì biển đứng yên, cuộn ngược có thể xem lại. B tự chạy 1,5 giây mỗi câu, dễ tranh sự chú ý với lời Kinh Thánh.

**Giữ A, bổ sung nút thu nhỏ tranh.** B có thể dành cho chế độ kể chuyện.

### Ru-tơ — Chọn B

B gần với một cuốn Kinh Thánh minh họa nhất. Những chi tiết nhỏ như gié lúa, chòi nghỉ, bình nước làm sáng nghĩa câu đọc. Khoảng trắng và màu sắc rất dịu.

A đẹp nhưng thợ gặt cúi liên tục, mây trôi, lúa lay ngay cả khi người đọc dừng lại. Tranh cố định còn chiếm khoảng một phần ba màn hình điện thoại.

**Giữ tranh mở đầu của A, dùng cơ chế minh họa của B.** Đây là mẫu dễ nhân rộng nhất sang các sách khác.

### Bản đồ sống — Chọn lai, thiên về B

Desktop dùng B với bản đồ bên phải. Điện thoại dùng dải gọn của B, kết hợp tiến độ liên tục của A để tránh bản đồ chạy đuổi khi cuộn nhanh.

Nét mực, dấu chân và trại giúp người đọc hiểu hành trình. Việc phân biệt tuyến phỏng đoán bằng nét đứt đặc biệt đáng giữ. Âm thanh mặc định tắt là hợp lý.

## 3. Lỗi cần sửa trước khi tích hợp

| Demo | Lỗi cụ thể và hướng sửa |
|---|---|
| Biển rẽ | Ảnh 1440×1000 cho thấy tranh và điều khiển chiếm gần 60% chiều cao. Giới hạn khung cố định, cho phép thu gọn. |
| Biển rẽ | `paint()` làm đoàn người biến mất hoàn toàn khoảng câu 26,5. Câu 23–28 chưa có quân Ê-díp-tô truy đuổi. Cần phân biệt hai đoàn để kể đúng diễn biến. |
| Ru-tơ | B vẫn chạy các animation CSS vô hạn của cảnh chính dù mô tả là tranh tĩnh. Tắt animation trong `.stagewrap` khi chọn B. |
| Ru-tơ | Ảnh `ru-to-b-390-v14.png` có khoảng trống lớn sau câu 14 do `.moment` ẩn bằng opacity nhưng vẫn chiếm chỗ. Thu nhỏ minh họa và điều chỉnh ngưỡng xuất hiện. |
| Ru-tơ | Chế độ giảm chuyển động vẫn dịch chuyển mặt trời theo cuộn. Cần cố định trạng thái cuối và lắng nghe thay đổi cài đặt hệ thống. |
| Bản đồ | Ảnh `ban-do-A-390-rm.png` báo đã tới Si-na-i nhưng điểm cuối bị cắt khỏi khung. Sửa `vbFor()` theo phạm vi tuyến thực tế. |
| Bản đồ | Tuyến Ả Rập có nhãn chồng sát nhau. `strokeDashoffset` cũng vượt giới hạn chỉ animate transform/opacity của SPEC. Cần bố trí lại nhãn và đo chi phí vẽ. |

## 4. Thứ tự đưa vào app

1. **Ru-tơ B** — Xây cơ chế minh họa theo câu dùng chung, ít rủi ro nhất.
2. **Biển rẽ A** — Làm cảnh đặc sắc cho những phân đoạn có cao trào.
3. **Bản đồ sống B lai A** — Giá trị lâu dài cao, cần thêm công tích hợp dữ liệu, xử lý nhãn và kiểm thử mobile.

**Nguyên tắc chung:** dùng tranh lề cho việc đọc thường ngày, dành hoạt cảnh lớn cho những sự kiện đặc biệt, dùng bản đồ khi địa lý giúp hiểu lời Kinh Thánh.