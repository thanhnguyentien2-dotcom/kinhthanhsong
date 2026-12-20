# Đề bài cho ban cố vấn thiết kế — "Hành Trình Kinh Thánh"

Ban cố vấn gồm ba thành viên: **Claude** (chủ tọa, tổng hợp và dựng bản thiết kế cuối), **agy** (ý tưởng và phác thảo
thị giác), **codex** (kiến trúc UX, phản biện, tính khả thi). Mục tiêu: **thiết kế lại toàn bộ UI/UX** của ứng dụng,
ra một bản thiết kế hoàn chỉnh (mọi màn hình, desktop và điện thoại, sáng và tối).

Vòng 1 mỗi người làm **độc lập** (chưa xem ý của nhau). Vòng 2 phản biện chéo trên hướng đã tổng hợp.

## 1. Sản phẩm

Ứng dụng web tĩnh (SvelteKit, prerender, PWA đọc offline) để **đọc Kinh Thánh và thấy lịch sử hiện ra**: mỗi sách
được chia thành chuỗi *sự kiện*; mỗi sự kiện có tranh vẽ phác, vị trí trên bản đồ, nhân vật có mặt, đoạn Kinh Thánh.
Đọc tới đâu thì hành trình trên bản đồ đi tới đó. Lời hứa ở trang chủ: *"Đọc Kinh Thánh, thấy lịch sử hiện ra"*.

Người dùng: người lớn đọc Kinh Thánh tiếng Việt (giao diện có cả tiếng Anh); đọc nhiều trên điện thoại, cũng đọc trên
máy tính. Đây **vẫn là ứng dụng đọc sách**: phần chữ Kinh Thánh là chính, mọi thứ khác phục vụ việc đọc.

## 2. Nội dung và khả năng đang có (giữ nguyên, chỉ thiết kế lại giao diện)

- 5 sách có minh họa: Sáng-thế Ký (26 sự kiện), Xuất Ê-díp-tô Ký (34, có tuyến đường và 2 giả thuyết tuyến),
  Lê-vi Ký (26, có phần "Chi tiết" giải thích từng bước nghi lễ), Ru-tơ (12, có tuyến đường), Ma-thi-ơ (41, có tuyến).
  Tổng 139 sự kiện. Mỗi sách chia 4–7 "hồi" (phần). Mục lục đủ 66 sách (sách chưa soạn vẫn đọc được chữ).
- Mỗi sự kiện: tên, lời dẫn một hai câu, đoạn Kinh Thánh (có thể dài cả chương), một **tranh vẽ phác bằng mã SVG**
  (nét mực run tay trên giấy, có chuyển động nhẹ), nơi chốn (55 địa danh, có độ chắc chắn: chính xác / phỏng đoán /
  cả vùng), nhân vật (57 người).
- Bản đồ (MapLibre + bản đồ nền tự dựng): tuyến đường của cả sách, vị trí hiện tại, có thể "tự chạy hành trình",
  chọn giả thuyết tuyến đường.
- Tấm xem lớn với ba chế độ: Minh họa / Bản đồ / Chi tiết (mô hình 3D, các bước giải thích).
- Tìm kiếm ⌘K: sự kiện, địa danh, nhân vật, câu (`14:21`), tên sách; không phân biệt dấu.
- Bản dịch: Bản Truyền Thống 1925 và KJV đi kèm; bản khác qua YouVersion. Đánh dấu câu (highlight).
- Tùy chọn: Việt/Anh, Sáng/Tối/Tự động, 5 cỡ chữ, chữ có chân/không chân. Nhớ chỗ đang đọc, tiến độ từng sách.
- URL: `/` (trang chủ), `/Exod` (sách), `/Exod/ex-red-sea` (sự kiện).
- Offline: thông báo sẵn sàng offline, có bản mới, mất mạng.

Mã nguồn ở `src/` (đọc được để hiểu thật sự có gì): `src/routes/+page.svelte` (trang chủ),
`src/lib/features/workspace/Workspace.svelte` (trang sách), `src/lib/features/{reader,stage,journey,outline,search,shell,translation}`,
`src/app.css` (token màu/chữ), `content/` (dữ liệu). README.md mô tả giao diện hiện tại.

## 3. Hiện trạng (ảnh chụp)

- `docs/redesign/current/home-desktop.jpeg` — trang chủ: tựa lớn, nút đọc tiếp, 5 tấm tranh, mục lục 66 sách.
- `docs/redesign/current/book-desktop-light.png` và `book-desktop-dark.png` — trang sách trên desktop: cột trái là
  "sợi chỉ hành trình" (34 mốc), giữa là tranh + chữ, cột phải là ghi chú (bản đồ nhỏ, ở đâu, ai có mặt, tiếp theo).
- `docs/redesign/current/book-mobile.png` — điện thoại: thanh trên, sợi chỉ ngang, tranh, chữ, thanh dưới.

## 4. Lịch sử: những gì chủ sản phẩm đã bác

- Bố cục kiểu **dashboard** (thanh trên + tab chế độ + khung tranh cạnh khung chữ): bị chê là chung chung, xấu.
- "Chế độ Kể chuyện" tách khỏi chế độ đọc: bị gọi là "nhảm nhí". Không chia chế độ.
- Bản thiếu nhi (phong cách đồ chơi) đang gác lại. Bản này cho **người lớn**, phong cách sáng tạo, "sách minh họa".
- Yêu cầu của chủ sản phẩm: "đừng giữ cách cũ", "làm như một họa sĩ thiết kế truyện", tự quyết như một PO.
- Nhận xét của chủ tọa về bản hiện tại: tuy gọi là "sách minh họa" nhưng desktop vẫn là **ba cột** (ray trái, chữ,
  bảng phải nền xám) nên vẫn đọc ra là dashboard; bản đồ, thứ làm nên khác biệt, bị nhốt trong ô nhỏ; trang chủ là
  một danh sách dài; điện thoại có hai thanh công cụ ôm lấy trang đọc.

## 5. Ràng buộc

- Chữ Kinh Thánh phải tĩnh, dễ đọc, không bị trang trí lấn át. Nhân vật thánh được vẽ trang nghiêm.
- Minh họa **vẽ bằng mã SVG** (không dùng ảnh AI sinh, không ảnh chụp).
- Tiếng Việt nhiều dấu: phông phải đủ dấu, giãn dòng rộng rãi; tên riêng dài có gạch nối (Xuất Ê-díp-tô Ký).
- Điện thoại trước; vùng chạm ≥ 44px; tương phản chữ ≥ 4.5:1; tôn trọng giảm chuyển động; có sáng và tối.
- Không tài khoản, không máy chủ: mọi trạng thái lưu cục bộ.
- Giữ engine (schema nội dung, Journey theo chỉ số sự kiện, tìm kiếm, bản dịch, PWA). Chỉ thay lớp giao diện.
- Tránh "mùi AI": gradient tím, thẻ viền trái, emoji, bố cục SaaS.

## 6. Bản thiết kế cuối cần phủ

Trang chủ/thư viện; trang sách (mở đầu sách, đang đọc một sự kiện, chuyển sự kiện); bản đồ/hành trình; tấm xem lớn
(minh họa, bản đồ, chi tiết); nhân vật và nơi chốn; tìm kiếm; chọn sách, chọn bản dịch; tùy chọn hiển thị; đánh dấu
câu; trạng thái: sách chưa có minh họa, đang tải, lỗi tải bản dịch, offline, có bản mới, 404. Cả desktop và điện thoại.
