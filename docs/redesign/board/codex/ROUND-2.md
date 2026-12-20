# Vòng 2 · Ai được dời chỗ đọc?

## Sáu quyết định

1. **Đồng ý có điều kiện.** Hai mặt cùng cuộn khỏi màn hình, chữ bên dưới rộng tối đa 660 px. Khống chế chiều cao cả hai mặt, vì rút lời dẫn chẳng cứu được một bức tranh quá cao.
2. **Đồng ý có điều kiện.** So địa điểm theo tuyến đang chọn, chỉ vẽ khi có dữ liệu đường. Lê-vi Ký ghi Si-na-i một lần, đừng in “Vẫn ở” thêm 25 lần.
3. **Đồng ý.** Giữ hàng 48 px kể cả khi cuộn xuống, tính cả chỉ tiến trình 2 px. Chỉ này để nhìn, tên sách mở mục lục theo chương và hồi độc lập với bản đồ.
4. **Đồng ý có điều kiện.** Ghim, thước hồi, danh sách và phát đều chỉ đổi cảnh xem trước. Ghi riêng “Đang đọc Xuất 14:21” và “Đang xem 22/34”.
5. **Phản đối thứ tự.** Đặt ô tìm sách và lối vào 66 sách ngay trên màn đầu, trước năm bìa, kể cả ở 390 px. Hải đồ có năm sách nhưng chỉ bốn hành trình có đường đi.
6. **Đồng ý.** Đưa cả sáu yêu cầu vào nghiệm thu. Mời mở Giăng mà bản phát hành thiếu văn bản Giăng vẫn là ngõ cụt.

## Xuất 14 · Tranh lớn đến đâu?

**Hai mặt vẫn đủ chỗ.** Đây là dự toán CSS px khi vào đầu sự kiện 21, TT1925, zoom 100%, chưa đo bản dựng. Chừa lề 48 mỗi bên và gáy 48, chia 800 cho tranh 4:3 nguyên khung, 496 cho mặt chữ.

Mặt phải dự trù 406 px gồm số và tham chiếu 20, tựa “Vượt Biển Đỏ” 48, lời dẫn thật 3 × 30, bản đồ 108, địa danh kèm mức chắc chắn 44, ba nhân vật 2 × 24 và tổng khoảng cách 48. Chạm tranh để phóng lớn, không thêm hàng nút.

Ngoài hai mặt cần 144 px gồm đầu trang 48, lề trên 24, khoảng sau tranh 24 và “Chương 14” cả khoảng đệm 48. Theo agy mức 3/5, ba dòng Literata chiếm 3 × 18,5 × 1,85 ≈ 103 px. Điều kiện là **144 + max(cao tranh, cao mặt phải) + 103 ≤ chiều cao màn**.

| Màn | Trần chiều cao hai mặt | Tranh lớn nhất vừa cột, nguyên px 4:3 | Đáy dòng thứ ba |
|---|---:|---:|---:|
| 1440 × 900 | 653 | 800 × 600 | 847 |
| 1440 × 779 | 532 | 708 × 531 | 778 |

Giữ tranh 800 × 600 trên laptop thì câu đầu bắt đầu ở y=744, chỉ đủ một dòng. Chốt **680 × 510** dùng chung, dư 22 px ở màn thấp. Mặc định hiện hành 17 × 1,88 cần 96 px cho ba dòng, trần tương ứng 660 và 539, tranh tối đa 800 × 600 và 716 × 537. Nếu mặt phải tràn, thu lời dẫn vào chú giải, giữ nguyên cỡ Kinh Thánh.

## Bản đồ còn cướp quyền ở đâu?

Ngay lúc mở. Khi câu cuối sự kiện 20 còn đang đọc, chạm dải 21 đã khiến `Workspace.svelte:151–152` gọi `journey.goto(21−1)`. Dùng chung Journey thì phát cũng đổi chỉ số Reader theo dõi, rồi chỗ tạm lọt vào URL và Đọc tiếp. Tạo Journey thứ hai, khóa cuộn nền, dừng phát khi đóng, trả tiêu điểm không cuộn. Chỉ **Đọc từ đây** ghi một lần vào lịch sử.

Đổi tuyến cũng có thể đẩy câu xuống khi nhãn mới xuống dòng. Giữ neo câu và độ lệch khi dàn lại. Ghim chung 21–22 phải mở hai lựa chọn, kể cả khi đổi từ Suez sang bờ biển Ma-đi-an.

**Không thể chỉ thay giao diện.** Journey có tiến độ sự kiện, thiếu neo câu. Reader cuộn qua mốc nguyên nên không có sẵn chuyển động tuyến liên tục theo từng dòng như agy hứa. Cần thêm lưu và phục hồi câu, dựng dải SVG tĩnh và sửa `parseRef` đang bỏ qua tên sách. Với 61 sách chữ, `page.server.ts` trả 404 khi thiếu gói minh họa, `compact-build.mjs` loại văn bản. Phải mở nhánh đọc theo chương và sửa đóng gói.

## Giữ và bỏ từ agy

Giữ phiếu người/nơi có danh sách lần xuất hiện và phần giải thích ngay dưới từng giả thuyết. Bỏ viên nổi đang che chữ trên ảnh điện thoại. Trên ảnh thư viện, nhãn Xuất bị cắt ở mép trái. Trên hải đồ, hai bảng nổi che đất và ghim, phải căn tuyến theo vùng trống giữa chúng.

## Tám phép thử nghiệm thu

1. **Trang đọc 1440 × 900 và 1440 × 779** — mở 21 mặc định, thấy trọn tranh và ba dòng từ Xuất 14:1 trước khi cuộn.
2. **Trang đọc 390 × 844** — mở 21 thấy ba dòng, cuộn xuống vẫn thấy đầu trang, không chữ bị che. Cách trên nền trang chỉ cuộn.
3. **Hải đồ Xuất** — từ 14:21 phát sang 22, đổi tuyến, đóng rồi tải lại vẫn thấy 14:21 và đúng tuyến mới.
4. **Ghim Suez** — chọn 22 trong hai hàng, bấm Đọc từ đây tới Xuất 15, Back một lần về 14:21.
5. **Trang đọc Xuất** — đổi TT1925 sang KJV, tăng hai cỡ, câu 14:21 vẫn trong vùng nhìn.
6. **Thư viện 390 px** — tìm “dan so” ngay màn đầu, mở được chương 1 không có nút bản đồ trên cả bản thường và compact.
7. **Tìm trong Xuất** — nhập “Giăng 3:16”, xác nhận mở đúng Giăng 3:16, không đề xuất Xuất 3:16.
8. **Phụ bản** — Lê-vi Ký có bước thì mở được Chi tiết, không phát tuyến. Xuất 21 không hiện Chi tiết, cả hai tuyến đều ghi “phỏng đoán” cạnh nơi đến.
