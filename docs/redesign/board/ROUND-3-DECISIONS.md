# Vòng 3 · Quyết định: trang đọc máy tính ba cột

Chủ sản phẩm chọn lại bố cục cơ bản của bản cũ cho máy tính: Kinh Thánh ở giữa, nội dung khác ở hai bên. Ý kiến: [agy](agy/ROUND-3.md), [codex](codex/ROUND-3.md).

## Hai bên cùng đồng ý (đưa thẳng vào thiết kế)

- Hai cột bên **đứng yên** dưới đầu trang 48 px, chỉ cột giữa cuộn; cột bên chỉ tự cuộn khi tràn.
- **Cột trái**: sáu hồi; chỉ hồi đang đọc mở thành hàng sự kiện có tên và tham chiếu (cao ≥ 44 px); hồi đã qua có dấu ✓, hồi sắp tới ghi số sự kiện. Bỏ dãy 34 chấm vô danh.
- **Cột phải**: hồi và số thứ tự, bản đồ nhỏ tĩnh, "Ở đâu" kèm mức chắc chắn, chọn tuyến, ai có mặt, Trước/Tiếp theo ghim đáy. Bỏ "Tự chạy" (về Tờ hải đồ), bỏ thanh 6 gạch trùng sợi chỉ, bỏ mục "Đoạn Kinh Thánh" bị cắt.
- Chạm bản đồ nhỏ chỉ mở Tờ hải đồ xem trước; không dời chỗ đọc.
- Không vẽ dải bản đồ chặng đường trong dòng chữ khi cột phải đang hiện; giữa hai sự kiện chỉ còn một dòng chữ ("Vẫn ở …" hoặc "A → B · phỏng đoán").
- Cột phải đổi theo điểm dò cố định (agy 28%, codex 34%) có trễ 120 ms; cùng nơi thì giữ hình bản đồ, không bay camera.
- Gập: dưới ~1180 px gập cột trái, dưới 960 px gập cột phải và trả dải chặng đường về dòng chữ; điện thoại giữ một cột như vòng 2.
- Sách chỉ có chữ: không cột phải; cột trái là mục lục chương.

## Bất đồng và phân xử của chủ tọa

| Vấn đề | agy | codex | Chốt |
|---|---|---|---|
| Tranh mở đầu | Dải ngang: tranh 312 × 234 cạnh tựa, lộ 12–14 dòng | Tranh 4:3 nguyên khung 560 × 420 trên tựa | **codex**: bản cũ mà chủ sản phẩm thích có tranh lớn ở giữa; 560 × 420 ở màn cao ≥ 860, 512 × 384 ở màn thấp hơn. Đo trên bản dựng: tranh 560 × 420 cho 6 dòng Kinh Thánh ở 1440 × 900; tranh 512 × 384 cho 3 dòng ở 1440 × 779 (codex ước 10 dòng, thực tế ít hơn vì có dòng chú thích tranh và lời dẫn hai dòng) |
| Trước/Tiếp theo | Ghim đáy cột phải | Chuyển vào mục lục trái | **agy**: giữ ở cột phải như bản cũ; mục lục trái đã cho nhảy sự kiện |
| Nhân vật | — | — | Chủ tọa: phiếu nhân vật mở **trong cột phải** (có nút về sự kiện), không nổi trên chữ |
| Điểm dò | 28% | 34% | 34%, tối đa 320 px (codex) |

Kích thước chốt ở 1440: trái 232, giữa 888 (cột chữ 660), phải 320. Ở 1280: trái 200, chữ 620–640, phải 288.

Phép thử nghiệm thu cập nhật theo [codex](codex/ROUND-3.md#tám-phép-thử); hai phép "dan so" và "Giăng 3:16" chuyển sang bộ hồi quy chung.

Từ phác thảo [sketch3-reading.html](agy/sketch3-reading.html) của agy, nhận thêm: chọn tuyến là hai nút liền nhau ngay dưới "Ở đâu" thay cho ô thả xuống.
