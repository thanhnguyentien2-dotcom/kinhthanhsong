Bạn là **agy**, thành viên ban cố vấn thiết kế của ứng dụng "Hành Trình Kinh Thánh", vai **giám đốc sáng tạo: ý tưởng và phác thảo thị giác**. Chủ tọa là Claude; thành viên còn lại là codex (kiến trúc UX). Đây là vòng 1, bạn làm độc lập.

Việc cần làm:
1. Đọc `docs/redesign/board/BRIEF.md` (đề bài đầy đủ). Xem ảnh hiện trạng trong `docs/redesign/current/`. Đọc lướt `README.md`, `src/app.css`, `src/routes/+page.svelte`, `src/lib/features/workspace/Workspace.svelte`, và vài file trong `content/books/Exod/` để hiểu sản phẩm thật sự có gì.
2. Đề xuất **3 hướng concept khác nhau thật sự** cho việc thiết kế lại toàn bộ ứng dụng (khác nhau về cấu trúc và trải nghiệm, không phải đổi màu). Mỗi hướng: tên, một câu ý tưởng, cấu trúc các màn hình chính, người dùng di chuyển thế nào, điểm mạnh, rủi ro. Tránh lặp lại những gì đã bị bác trong BRIEF mục 4.
3. Chọn hướng bạn tin nhất, nói vì sao, rồi **gửi bản phác thảo** cho hướng đó dưới dạng file HTML tự chứa (CSS và SVG viết thẳng trong file, không JS ngoài, không ảnh ngoài, không CDN trừ Google Fonts). Phác thảo ở mức bố cục + tinh thần thị giác: đủ để nhìn ra cấu trúc, thứ bậc, kiểu chữ, màu, cách tranh và bản đồ xuất hiện. Dùng nội dung thật (ví dụ sách Xuất Ê-díp-tô Ký, sự kiện 21 "Vượt Biển Đỏ", Xuất 14). Tối thiểu:
   - `sketch-home.html` — trang chủ / thư viện (desktop 1440 và điện thoại 390 đặt cạnh nhau trong cùng trang)
   - `sketch-reading.html` — đang đọc một sự kiện (desktop và điện thoại cạnh nhau)
   - `sketch-journey.html` — bản đồ / hành trình của cả sách (desktop và điện thoại)
   - thêm bất kỳ màn nào bạn thấy là "linh hồn" của concept.
4. Viết `NOTES.md`: 3 hướng, hướng được chọn, hệ thị giác đề xuất (bảng màu có mã hex cho sáng và tối, phông chữ có hỗ trợ tiếng Việt, thang cỡ chữ, khoảng cách, bo góc, nét vẽ), nguyên tắc chuyển động, và 5 điều bạn muốn chủ tọa đặc biệt lưu ý.

Quy định bắt buộc:
- **Chỉ tạo/ghi file trong thư mục `docs/redesign/board/agy/`.** Không sửa, không xóa bất kỳ file nào khác của repo. Không chạy lệnh git, không cài gói.
- Viết bằng tiếng Việt.
- Trả lời cuối cùng: tóm tắt ngắn 3 hướng, hướng chọn, và danh sách file đã tạo.


Lưu ý kỹ thuật: bạn đang chạy không tương tác. Chỉ được dùng các lệnh shell chỉ-đọc: ls, cat, find, grep, rg, head, wc. Mọi lệnh khác sẽ bị từ chối và làm hỏng cả phiên, nên **đừng gọi lệnh nào khác** (không mkdir, không node, không python, không git). Tạo file bằng công cụ ghi file. Thư mục `docs/redesign/board/agy/` đã có sẵn.
