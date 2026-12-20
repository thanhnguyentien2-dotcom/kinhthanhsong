# Xưởng ý tưởng: làm ứng dụng thu hút, hấp dẫn

Chủ sản phẩm (20/12/2026): "cho thêm các nhân vật animation chạy nhảy khi cuộn trang chẳng hạn... rất nhiều ý tưởng sáng tạo thu hút hấp dẫn". Hướng đồ họa đang ưu tiên là Màu nước (`docs/redesign/styles/mau-nuoc.html`).

## Bối cảnh

- Tranh sự kiện được vẽ bằng code từ dữ liệu (`content/books/*/scenes.json`, `src/lib/scene/`). Đã có `motion.ts`, `Particles.svelte`, `emitters.ts`.
- Bản đồ dùng MapLibre (`src/lib/features/stage/`). Hành trình được chia theo hồi và sự kiện.

## Luật giữ nguyên

- Không có gì che chữ Kinh Thánh.
- Hoạt hình phải tắt hẳn khi người dùng chọn `prefers-reduced-motion`.
- Mượt trên điện thoại tầm trung.
- Trang nghiêm, hợp nội dung thánh: không biến Kinh Thánh thành trò chơi rẻ tiền.

## Mỗi người đề xuất 12 ý

Mỗi ý gồm:

1. Tên.
2. Người dùng thấy gì, làm gì: kể như một khoảnh khắc cụ thể, ví dụ ở sự kiện Vượt Biển Đỏ hay Ru-tơ mót lúa.
3. Vì sao hấp dẫn và vì sao vẫn trang nghiêm.
4. Cách làm: công nghệ (CSS scroll-driven animation, `IntersectionObserver`, SVG/SMIL, Lottie, Rive, GSAP ScrollTrigger, Web Audio…), thư viện cần thêm và dung lượng, file chính trong repo.
5. Độ khó (S/M/L) và rủi ro.

Ý tưởng nên trải rộng ra:

- Hoạt hình gắn với cuộn trang.
- Bản đồ sống.
- Nhân vật.
- Âm thanh môi trường.
- Chuyển cảnh.
- Cá nhân hóa và tiến trình đọc.
- Trang chủ.
- Những khoảnh khắc "wow" ở cảnh lớn.

Cuối bài, chọn ra 3 ý đáng làm bản demo nhất.
