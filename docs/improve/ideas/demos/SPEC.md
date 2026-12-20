# Bản demo ý tưởng: đề bài

Sonnet và codex cùng chọn ba ý: biển rẽ theo nhịp cuộn, đoàn người hoặc gia đình đi theo dòng chữ, và bản đồ sống vẽ bằng mực. Mỗi demo là **một file HTML tự chứa** trong thư mục này. Mỗi file có **hai phương án** (A và B), chuyển bằng một nút ở đầu trang, để so sánh theo nguyên tắc nhiều phương án.

## Chung cho mọi demo

- Nội dung thật: câu Kinh Thánh bản Truyền Thống 1925. Hình vẽ bằng SVG/CSS theo cảm giác **màu nước**: mảng loang, vân giấy nhẹ, viền hình rõ. Tham khảo `docs/redesign/styles/mau-nuoc.html`.
- Bố cục giống trang đọc thật:
  - Cột chữ tối đa 660 px.
  - Tranh 4:3 phía trên.
  - Trên điện thoại (390 px) vẫn chạy tốt.
- **Không che chữ.** Hoạt hình chỉ nằm trong khung tranh hoặc lề.
- `prefers-reduced-motion`: hiện trạng thái cuối, tĩnh. Nút "Giảm chuyển động" trong demo cũng làm được việc này.
- Không tải gì từ mạng. Nếu dùng thư viện (GSAP, Lottie…), ghi trong ghi chú "khi đưa vào app cần thêm X, nặng Y kB". Bản demo thì viết tay bằng JS thuần và CSS scroll-driven animation (có dự phòng `IntersectionObserver` hoặc scroll listener cho Safari).
- Mượt 60 fps: chỉ animate `transform` và `opacity`, không animate filter.
- Cuối trang có ô ghi chú gồm cách làm, chi phí đưa vào app (file nào trong `src/lib/scene`, `src/lib/features/stage`) và rủi ro.

## Ba demo

1. `bien-re.html`, Vượt Biển Đỏ, Xuất 14:19–29.
   - Hai bức tường nước rẽ ra.
   - Gió đông thổi, cát lộ ra.
   - Đoàn dân bước qua theo câu đọc.
   - Câu 26–28: nước khép lại.
   - **A:** gắn chặt vào thanh cuộn (scrub), cuộn ngược thì biển khép lại.
   - **B:** mỗi câu là một nhịp; khi câu chạm dòng đọc, hoạt cảnh của nhịp đó tự chạy 1–2 giây.
2. `ru-to.html`, Ru-tơ mót lúa, Ru-tơ 2:1–17.
   - Ru-tơ đi theo sau thợ gặt.
   - Bông lúa rơi, giỏ đầy dần.
   - Mặt trời đi từ sáng tới chiều theo tiến độ đọc chương.
   - Bô-ô xuất hiện ở câu 4.
   - **A:** cảnh ngang toàn khung, nhân vật đi từ trái sang phải theo cuộn.
   - **B:** tranh tĩnh, có các "khoảnh khắc nhỏ" (một bông lúa rơi, một giỏ đầy) hiện ở lề cạnh câu tương ứng.
3. `ban-do-song.html`, bản đồ hành trình Xuất Ê-díp-tô, từ Ram-se tới Si-na-i.
   - Nét mực màu nước tự vẽ dần theo tiến độ đọc.
   - Chấm đoàn người, dấu chân, trại ở các điểm dừng.
   - Tuyến giả thuyết vẽ nét đứt, ghi "phỏng đoán".
   - Bản đồ vẽ bằng SVG đơn giản (bờ biển, Nin, vịnh), không dùng MapLibre trong demo.
   - **A:** bản đồ là dải ngang ở đầu, nét mực chạy theo cuộn chữ bên dưới.
   - **B:** bản đồ cố định ở cột phải (máy tính) hoặc dải gọn (điện thoại); mỗi sự kiện đọc xong thì nét mực "thấm" thêm một chặng, có tiếng bước nhẹ tùy chọn (Web Audio, mặc định tắt).
