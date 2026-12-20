# Thiết kế lại "Hành Trình Kinh Thánh": bản chốt của ban cố vấn

Ngày 20/12/2026 · nhánh `redesign/normal` · chỉ là thiết kế, chưa đổi mã sản phẩm.

- Bản thiết kế (28 khung): https://claude.ai/artifact/AxiAJAb6Ya9Q3pEivMvWnf
- Nguồn của bản thiết kế: [canvas/](canvas/) (`src/` là bản viết tay, `project/` là bản dựng, `tools/build.py` dựng lại)
- Biên bản: [board/BRIEF.md](board/BRIEF.md), [board/ROUND-1-SYNTHESIS.md](board/ROUND-1-SYNTHESIS.md), vòng 2 của [agy](board/agy/ROUND-2.md) và [codex](board/codex/ROUND-2.md), vòng 3 [board/ROUND-3-DECISIONS.md](board/ROUND-3-DECISIONS.md)

## Hướng đã chốt: sách ký sự có tờ hải đồ gấp

Chỉ có hai nơi: **Thư viện** và **Sách**. Chữ Kinh Thánh đứng một cột; tranh mở đầu mỗi sự kiện như tờ phụ bản; bản đồ là tờ gấp, mở ra khi cần, gấp lại là về đúng câu đang đọc.

| Phần | Quyết định | Ai đề xuất |
|---|---|---|
| Trang đọc, máy tính | **Đổi ở vòng 3 theo chủ sản phẩm:** ba cột. Trái là hành trình theo hồi (hồi đang đọc mở thành hàng sự kiện); giữa là tranh 4:3, tựa, lời dẫn và chữ Kinh Thánh cột 660 px; phải là bản đồ nhỏ, nơi chốn và mức chắc chắn, tuyến, người có mặt, Trước/Tiếp theo. Hai cột bên đứng yên. Xem [ROUND-3-DECISIONS.md](board/ROUND-3-DECISIONS.md) | chủ sản phẩm; agy và codex đồng ý chi tiết |
| Cỡ tranh | 560 × 420 nguyên khung trong cột giữa (512 × 384 ở màn thấp hơn 860 px). Đo trên bản dựng: 6 dòng Kinh Thánh ở 1440 × 900; 3 dòng ở 1440 × 779 với tranh 512 × 384 | codex, chủ tọa phân xử ở vòng 3 |
| Địa lý trong dòng đọc | Máy tính: bản đồ ở cột phải, trong dòng chữ chỉ còn một dòng "A → B · phỏng đoán" hoặc "Vẫn ở …". Điện thoại và màn dưới 960 px: dải chặng đường có bản đồ nhỏ. Lê-vi Ký ghi nơi một lần | chủ tọa, codex, agy |
| Khung điều khiển | Đầu trang 48 px luôn hiện, sợi chỉ tiến trình 2 px chia theo hồi. Không nút nổi, không thanh đáy, không gì che chữ | codex, agy bỏ viên la bàn nổi |
| Tờ hải đồ | Toàn màn, là lớp **xem trước**: ghim, thước hồi, danh sách, tự chạy chỉ đổi cảnh xem. Chỉ "Đọc từ đây" dời chỗ đọc. Luôn ghi riêng "Đang đọc" và "Đang xem". Bảng điều khiển là cột đặc bên trái, không nổi trên bản đồ | codex |
| Thư viện | Ô tìm và lối vào 66 sách ngay màn đầu; thẻ Đọc tiếp có tranh; hải đồ năm hành trình; năm sách minh họa xếp lệch; mục lục 66 sách | chủ tọa, codex đổi thứ tự |
| Chi tiết từng bước | Chỉ hiện khi sách có dữ liệu. Máy tính rộng: có thể **ghim cạnh chữ** (ý agy bảo lưu, nhận làm tùy chọn, không mặc định). Điện thoại: toàn màn | agy |
| Ban đêm | "Đèn dầu": nền nâu ấm `#1A1714`, không đen tuyệt đối | agy |

Bảng màu, chữ, thành phần và sáu luật không đổi nằm ở khung **Hệ thiết kế** trong bản thiết kế.

## Các khung

| Trang | Khung |
|---|---|
| Màn hình chính | Thư viện (máy tính, điện thoại) · Mở sách: trang bìa và mục lục (máy tính, điện thoại) · Đọc sự kiện 21 ba cột (máy tính), một cột (điện thoại) · Cuộn từ 21 sang 22 · Tờ hải đồ (máy tính, điện thoại) · Xem tranh lớn · Chi tiết ghim cạnh chữ · Chi tiết trên điện thoại |
| Tra cứu và trạng thái | Tìm tham chiếu sang sách khác · Tìm từ khóa · Mục lục theo chương · Nhân vật trong cột phải · Phiếu nơi chốn · Tùy chọn và bản dịch · Chọn câu · Sách chỉ có chữ (máy tính, điện thoại) · Sáu trạng thái |
| Ban đêm | Thư viện · Đọc (máy tính, điện thoại) · Tờ hải đồ (máy tính, điện thoại) |
| Hệ thiết kế | Màu sáng và tối, chữ, thành phần, dấu trên hải đồ, sáu luật |

Chữ Kinh Thánh, tên sự kiện, người, nơi và mức chắc chắn trong các khung lấy từ dữ liệu thật của ứng dụng.

## Tám phép thử nghiệm thu (codex)

1. Trang đọc 1440 × 900 và 1440 × 779: mở sự kiện 21, thấy trọn tranh và ít nhất ba dòng từ Xuất 14:1 trước khi cuộn.
2. Trang đọc 390 × 844: thấy ít nhất ba dòng, cuộn xuống vẫn thấy đầu trang, không chữ nào bị che.
3. Hải đồ Xuất: từ 14:21 tự chạy sang 22, đổi tuyến, gấp lại rồi tải lại trang vẫn ở 14:21 và đúng tuyến mới.
4. Ghim Suez (hai sự kiện 21 và 22): chọn 22, bấm Đọc từ đây tới Xuất 15, Back một lần về 14:21.
5. Đổi TT1925 sang KJV, tăng hai cỡ chữ: câu 14:21 vẫn trong vùng nhìn.
6. Thư viện 390 px: tìm "dan so" ngay màn đầu, mở được chương 1, không có nút Bản đồ, trên cả bản thường và bản compact.
7. Tìm "Giăng 3:16" khi đang ở Xuất: mở đúng Giăng 3:16, không đề xuất Xuất 3:16 như kết quả chính.
8. Lê-vi Ký có bước thì mở được Chi tiết; Xuất 21 không hiện Chi tiết; cả hai tuyến đều ghi "phỏng đoán" cạnh nơi đến.

## Không chỉ là đổi giao diện

Những việc này cần sửa lõi, không làm được bằng CSS:

- **Journey xem trước tách khỏi Journey đang đọc.** Hiện `Workspace.svelte` gọi `journey.goto()` khi chạm bản đồ, nên xem bản đồ làm mất chỗ đọc.
- **Neo theo câu.** Journey chỉ lưu sự kiện, chưa lưu câu; đổi bản dịch làm mất vị trí.
- **`parseRef` bỏ qua tên sách** (`search/search.ts`), nên "Giăng 3:16" trong Xuất thành Xuất 3:16.
- **61 sách chỉ có chữ là ngõ cụt.** `page.server.ts` trả 404 khi thiếu gói minh họa; `compact-build.mjs` loại văn bản. Cần nhánh đọc theo chương và sửa đóng gói.
- **Dải chặng đường** là SVG tĩnh dựng lúc build, không phải MapLibre thu nhỏ.
- **Mới so với hiện tại** (cần quyết có làm không): đánh dấu câu và danh sách câu đã đánh dấu.

## Lỗi nội dung gặp khi dựng

- `static/text/vi1925`: sót mã VNI cũ ở ít nhất 921 câu (đếm các từ bắt đầu bằng "Aá", "Eù", "Où", "Uù"), ví dụ "Aáy" (Xuất 15:25, Lê-vi 16:4), "Eùp-ra-im", "Oùc-ran" (Dân-số 1:10, 1:13), "Biển-dỏ" (Xuất 13:18).
- KJV lẫn chú thích vào dòng chữ ("1.11 grass: Heb. tender grass").
