# Phòng thử phong cách đồ họa: đề bài chung

Chủ sản phẩm yêu cầu (20/12/2026): thử nhiều phong cách đồ họa khác nhau, dựng design để review và so sánh trước khi triển khai. Mục tiêu sản phẩm là **thu hút, dễ nhìn, dễ sử dụng**, dành cho người lớn đọc Kinh Thánh.

Bố cục đã chốt, không đổi: Thư viện và Sách, trang đọc máy tính ba cột. Phòng thử chỉ đổi **ngôn ngữ đồ họa**.

## Mỗi phong cách là một file HTML tự chứa

Đặt tên `docs/redesign/styles/<mã>.html`.

- Không tải gì từ mạng: không CDN, không Google Fonts. Font dùng `font-family: 'Literata', Georgia, serif` cho chữ đọc và `'Inter', system-ui, sans-serif` cho nhãn.
- Hình vẽ bằng SVG inline. Được dùng SVG filter (feTurbulence, feDisplacementMap…) và CSS.
- Nếu phong cách cần thư viện JS (ví dụ rough.js cho nét vẽ tay), có thể đề xuất trong ghi chú. Bản mẫu vẫn phải tự vẽ bằng SVG tĩnh.
- Khung trang 1440 × 1700 px, nền theo phong cách, gồm các thành phần dưới đây xếp dọc, có nhãn nhỏ ghi tên từng thành phần.

## Các thành phần phải có, cùng nội dung thật

1. **Tranh sự kiện 21 "Vượt Biển Đỏ"** (Xuất 14), khung 560 × 420 (4:3).
   - Dân Y-sơ-ra-ên đi giữa hai bức tường nước trên đất khô, Môi-se giơ gậy, trụ mây/lửa phía sau.
   - Không vẽ mặt người chi tiết: người là hình dáng, bóng.
2. **Khối đọc** cột 660 px:
   - Tựa "Vượt Biển Đỏ".
   - Dòng chặng "Ê-tam → Biển Đỏ · phỏng đoán".
   - Ba câu Xuất 14:21–23, bản Truyền Thống 1925:
     - 21: "Vả, Môi-se giơ tay ra trên biển, Đức Giê-hô-va dẫn trận gió đông thổi mạnh đến đùa biển lại trọn cả đêm; Ngài làm cho biển bày ra khô, nước phân rẽ."
     - 22: "Dân Y-sơ-ra-ên xuống giữa biển, đi như trên đất cạn; còn nước làm thành một tấm vách ngăn bên hữu và bên tả."
     - 23: "Người Ê-díp-tô đuổi theo; các ngựa, binh xa, cùng lính kỵ của Pha-ra-ôn đều theo xuống giữa biển."
   - Số câu nhỏ, dễ thấy.
3. **Bản đồ nhỏ** 320 × 220:
   - Bờ biển châu thổ Nin và vịnh Suez.
   - Hai tuyến: "Tuyến phía nam" (nét liền) và "Tuyến Ả Rập" (nét đứt).
   - Ghim "Biển Đỏ" kèm nhãn mức chắc chắn "phỏng đoán".
4. **Thẻ Đọc tiếp** (trang chủ): tranh thu nhỏ, "Xuất Ê-díp-tô Ký · Sự kiện 21/34", nút "Đọc tiếp".
5. **Bộ 8 biểu tượng** 24 px: tìm, bản đồ, sách, trước, sau, cỡ chữ, đánh dấu, đóng.
6. **Hai bản màu** của thẻ Đọc tiếp và khối đọc:
   - Ban ngày.
   - Ban đêm. Ban đêm phải dịu mắt, chữ chính tương phản ≥ 4,5:1.

## Kèm theo trong file, phía trên cùng

- Tên phong cách.
- Ba từ khóa cảm xúc.
- Bảng màu (6–8 ô, có mã hex).
- Cặp chữ.
- Ghi chú triển khai:
  - Chi phí vẽ thêm 34 tranh cho Xuất và 5 sách.
  - Có cần thư viện nào không.
  - Rủi ro khi đọc lâu.

## Tiêu chí review sau khi dựng

Chấm 1–10 theo các tiêu chí:

- Thu hút
- Dễ nhìn
- Hợp nội dung thánh, trang nghiêm
- Nhất quán giữa tranh, bản đồ và biểu tượng
- Chi phí sản xuất 200+ tranh
- Đọc lâu ban đêm

## Quyết định của chủ sản phẩm (20/12/2026, 22:58)

**Ưu tiên Màu nước** ("tao đang thấy màu nước là đẹp nhất"). Đây là ý thích, chưa phải lệnh cứng: chủ sản phẩm muốn thêm nhiều ý sáng tạo, ví dụ nhân vật hoạt hình chạy nhảy khi cuộn trang.

- Bản lai `lai-mau-nuoc.html` giữ ánh sáng, chất giấy và màu loang của Màu nước, rồi sửa các điểm yếu người chấm đã nêu: ranh giới trụ mây và trụ lửa, bóng người lổn nhổn, bản đêm. Bản này dùng làm bản mẫu triển khai.
- `lai-hai-do.html` chỉ để tham khảo.
- Triển khai bằng cách thêm "lớp màu nước" cho bộ vẽ cảnh theo dữ liệu (`src/lib/scene/Sketch.svelte`, `prims.ts`): bộ lọc SVG loang màu, vân giấy, nền rửa màu. Không vẽ tay từng tranh, nên chi phí cho 200+ tranh vẫn thấp.
