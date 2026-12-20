# Demo "nhân vật giữa các dòng chữ": đề bài

Ý của chủ sản phẩm: các nhân vật hoạt hình nhỏ chạy, nhảy, leo **giữa các dòng chữ** khi người đọc cuộn. Lớp nhân vật này **độc lập với tranh minh họa** của cảnh, không nằm trong tranh và không điều khiển tranh. Đây chỉ là một hướng thử, nên cần nhiều phương án để so sánh.

## Yêu cầu chung

- **Một file HTML tự chứa** trong thư mục này, tên `nhan-vat-<tên>.html`. Không dùng thư viện ngoài, chỉ SVG, CSS và JS thuần.
- **Nội dung thật:** một chương bản Truyền Thống 1925, lấy từ `static/text/vi1925/<Sách>.json` (mảng chương → mảng câu). Chép thẳng vào file, không fetch.
- **Không có tranh cảnh:** chỉ có cột chữ đọc (rộng khoảng 640px, chữ serif 18–19px, giãn dòng 1.85, nền giấy kem) và lớp nhân vật.
- **Nhân vật** đi theo dòng chữ. Chúng có thể đứng trên đầu dòng, leo lên chữ hoa đầu đoạn, nhảy qua số câu, hoặc ngồi nghỉ ở cuối đoạn. Chúng chuyển động theo nhịp cuộn hoặc theo câu đang đọc, và tự đứng yên khi người đọc dừng lại.
- **Không được che chữ đang đọc.** Nhân vật nhỏ, tối đa khoảng 28px. Chúng không đè lên câu đang sáng và không nhấp nháy gây rối mắt.
- **Trang nghiêm:** không làm đề tài trở nên trẻ con hay buồn cười. Hướng nét là màu nước hoặc mực, tông ấm.
- **Phải chạy tốt trên điện thoại** (390px) và giữ 60fps. Khi bật `prefers-reduced-motion`, nhân vật đứng yên hoặc ẩn đi. Có thêm một nút "Tắt nhân vật".
- **Hai phương án A/B** trong cùng file, chuyển bằng một nút ở đầu trang. Hai phương án phải khác nhau thật sự về cách làm, không chỉ khác màu.
- **Chụp ảnh** vào `shots/nhan-vat-<tên>-{A,B}-{desk,phone}.png`, nếu công cụ cho phép.
- Không sửa file nào khác.
