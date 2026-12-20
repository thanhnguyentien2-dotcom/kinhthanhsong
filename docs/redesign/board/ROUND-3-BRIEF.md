# Vòng 3 · Trang đọc trên máy tính trở lại bố cục ba cột

## Quyết định của chủ sản phẩm (không bàn lại)

Sau khi xem bản thiết kế 28 khung, chủ sản phẩm nói: ở trang đọc trên máy tính, họ vẫn thích **bố cục cơ bản** của bản cũ: **nội dung Kinh Thánh ở giữa, các nội dung còn lại ở hai bên trái và phải**. Họ thích bố cục, không nhất thiết từng chi tiết của bản cũ.

Ảnh bản cũ: `docs/redesign/current/book-desktop-light.jpeg` (cột trái: sợi chỉ hành trình theo hồi; giữa: tranh, tựa, lời dẫn, chữ Kinh Thánh; phải: hồi, bản đồ nhỏ, tự chạy, ở đâu, tuyến, ai có mặt, trước/tiếp theo).

Bản chốt vòng 2 (đang thay thế phần trang đọc máy tính): `docs/redesign/DESIGN.md`. Bản thiết kế đang có trang đôi mở đầu rồi chữ một cột, không cột bên.

## Giữ nguyên từ vòng 2

- Đầu trang 48 px luôn hiện + sợi chỉ tiến trình 2 px; không gì nổi trên chữ, không thanh đáy.
- Tờ hải đồ là lớp xem trước; chỉ "Đọc từ đây" dời chỗ đọc.
- Mức chắc chắn đi cùng tên nơi; nút Bản đồ/Chi tiết chỉ khi có dữ liệu; neo theo câu.
- Điện thoại giữ nguyên một cột như vòng 2.
- Bảng màu, chữ, đèn dầu.

## Cần trả lời

1. Mỗi cột chứa gì, rộng bao nhiêu ở 1440 × 900, 1280 × 800 và 1024 (khi nào gập cột nào)? Cột chữ không hẹp hơn ~600 px.
2. Khi cuộn: hai cột bên đứng yên (sticky) hay cuộn theo? Nội dung cột phải đổi theo câu/sự kiện đang đọc như thế nào mà không giật?
3. Tranh mở đầu sự kiện và dải chặng đường: nằm trong cột giữa, hay chuyển sang cột phải? Có còn cần dải chặng đường trong dòng chữ khi cột phải đã có bản đồ?
4. Sửa được những lỗi của bản cũ mà vòng 1 đã chỉ ra (nhãn "Tranh, bản đồ, chi tiết" đè lên tranh, cột phải bị cắt "ĐOẠN KINH THÁNH", tựa 0.94 dính dấu, bản đồ nhỏ đổi chỗ đọc khi chạm) ra sao?
5. Một điều bạn sẽ bảo vệ, một điều bạn sẽ bỏ.
