## 1. Bảng chấm chéo

Mình đã đọc SPEC, mã HTML/CSS/JS của cả ba demo và đối chiếu 11 ảnh chụp hiện có. Điểm càng cao càng tốt, năm tiêu chí có trọng số bằng nhau.

| Phương án | Hấp dẫn | Không phiền đọc | Trang nghiêm | Điện thoại | Dễ đưa vào app | TB |
|---|---:|---:|---:|---:|---:|---:|
| Sonnet A · Thú chạy giữa dòng | 9 | 3 | 5 | 4 | 4 | **5,0** |
| Sonnet B · Thú leo thang số câu | 7 | 8 | 6 | 5 | 6 | **6,4** |
| Codex A · Chiên và người chăn | 9 | 7 | 8 | 7 | 5 | **7,2** |
| Codex B · Chiên theo câu | 6 | 9 | 8 | 9 | 9 | **8,2** |
| Agy A · Đàn chim sẻ | 9 | 6 | 8 | 6 | 6 | **7,0** |
| **Agy B · Hoa huệ và một sẻ** | **8** | **9** | **10** | **9** | **8** | **8,8** |

Điểm điện thoại dựa trên bố cục và cơ chế xử lý chuyển động trong mã. Chưa đo trực tiếp 60fps trên thiết bị 390px. Agy B thiếu ảnh desktop.

## 2. Tốt nhất tổng thể — Agy B

Agy B có cảm giác như một trang Kinh Thánh được minh họa bằng tay. Chim sẻ nhỏ đi dọc lề trái, hoa huệ nở ở cuối đoạn đã đọc. Người đọc có thể quên sự hiện diện của chúng khi tập trung vào lời Kinh Thánh. Đây là phẩm chất quan trọng nhất.

Tuy nhiên, mỗi demo thắng ở một khía cạnh riêng.

- **Sonnet A** sát ý tưởng ban đầu nhất. Đoàn thú đi thành cặp, đổi hướng cuối dòng rồi vào tàu rất có duyên. Nhưng chuyển động ngang liên tục cạnh tranh trực tiếp với chuyển động mắt.
- **Codex A** kể chuyện hay nhất. Chiên gặp người chăn ở câu 4 rồi được vác lên vai ở câu 5–6 là chi tiết đáng giữ.
- **Codex B** có kiến trúc dễ triển khai nhất. Một nhân vật, một vị trí theo câu, chuyển động ngắn 260ms, dùng `IntersectionObserver`. Có thể áp dụng rộng rãi.
- **Agy A** đẹp và sống động, nhưng nhiều chim bay ngẫu nhiên khiến người đọc khó đoán nơi chuyển động tiếp theo.

## 3. Bản lai đề xuất

**Mỹ thuật Agy B + cơ chế Codex B + khoảnh khắc kể chuyện Codex A.**

- Một nhân vật màu nước 16–22px ở lề, di chuyển khi đổi câu, nghỉ hoàn toàn khi dừng.
- Thỉnh thoảng đậu ở cuối đoạn nếu đủ khoảng trống.
- Chỉ những phân đoạn có nội dung phù hợp mới có hoạt cảnh riêng, chẳng hạn chiên được tìm thấy hoặc chim trời bay lên.
- Dùng chung bộ máy định vị cho mọi chương. Khai báo hoạt cảnh đặc biệt bằng dữ liệu theo sách, chương, câu. Chương không phù hợp có thể để trống.

## 4. Lỗi cụ thể cần sửa

| Demo | Vấn đề |
|---|---|
| Sonnet A | Ảnh desktop câu 17 cho thấy thú đè lên chữ “khỏi”. Giảm opacity xuống 20% ở câu hiện tại vẫn chưa đáp ứng SPEC. Thú hiện thành bóng đen, mất sắc độ mực ấm. |
| Sonnet B | Tắt nhân vật hoặc bật giảm chuyển động làm mất cả số câu vì chúng nằm trong `#layer`. Lề thang chiếm quá nhiều chiều rộng điện thoại. |
| Sonnet A/B | `requestAnimationFrame` chạy vô hạn kể cả khi tắt. B còn có hoạt ảnh thở lặp khi nghỉ. |
| Codex A | Chiên và người chăn tiếp tục xuất hiện sang dụ ngôn đồng bạc và người con hoang đàng, gây sai ngữ cảnh. |
| Codex A/B | Khoảng đệm 32px mỗi câu và lề hai bên làm giảm đáng kể lượng chữ trên điện thoại, kể cả khi tắt nhân vật. |
| Agy A | Điểm đậu tránh câu sáng nhưng quỹ đạo bay chưa kiểm tra va chạm với chữ. |
| Agy B | Chuyến bay tới 950ms có thể bị đổi đích liên tục khi cuộn nhanh. Cần rút ngắn hoặc bỏ qua chuyển động khi cuộn mạnh. |

## 5. Có nên đưa vào app?

**Có, nhưng để người đọc tự bật. Mặc định tắt.**

Đây là một nét riêng đáng thử của Kinh Thánh Sống, đặc biệt khi đọc các câu chuyện cùng trẻ em hoặc gia đình. Nhưng khi suy ngẫm, cầu nguyện, đọc Thi Thiên hay những phân đoạn đau thương, nhân vật chuyển động có thể phá vỡ bầu khí.

Mình sẽ đặt tùy chọn **“Nhân vật đồng hành”** trong cài đặt đọc, độc lập với tranh minh họa, ghi nhớ lựa chọn và tự ẩn khi thiết bị yêu cầu giảm chuyển động.

Nếu chỉ đầu tư một phiên bản để thử nghiệm, mình chọn bản lai Agy B và Codex B.