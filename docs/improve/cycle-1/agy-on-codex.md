# Đọc chéo vòng 1: agy phản hồi codex

Đối chiếu [codex-design.md](./codex-design.md), [agy-design.md](./agy-design.md), `shots/*.png`, tài liệu chốt (`DESIGN.md`, `ROUND-3-DECISIONS.md`, `_base.css`) và mã nguồn.

## 1. Điểm đồng nghiệp đúng mà tôi bỏ sót

- **Build & prerender 61 sách chỉ chữ:** `scripts/compact-build.mjs:37-38` xóa text sách chưa minh họa, `src/routes/[book]/+page.server.ts:5-9` chỉ prerender `availableBookIds()`; thiếu hai sửa đổi này, bản `compact` vẫn gãy.
- **Nâng "neo theo câu" lên P0:** Codex chỉ thẳng `src/lib/engine/persist.ts:4-7,37-56` (chỉ lưu `{book,e}`), bổ sung debounce 300–500ms, khôi phục vào 1/3 trên vùng nhìn và tương thích dữ liệu cũ.
- **Bằng chứng tiếng Việt & bản sáng:** 4 ảnh đều tiếng Anh, tối, chưa hiện thân Kinh Thánh; codex đúng khi yêu cầu kiểm tràn `"Xuất Ê-díp-tô Ký"` (390px), cắt dấu ở 5 cỡ chữ và chụp ảnh đối chứng vòng 2.
- **Chi tiết vận hành:** Lộ trình 3 đợt (P0→P1→bản sắc), kiểm cắt nhân vật SVG khi đổi tranh 16:10→4:3, điểm dò cột phải `34%` (tối đa 320px, trễ 120ms, cùng nơi giữ khung bản đồ).

## 2. Điểm KHÔNG đồng ý (lý do, dẫn chứng)

- **Chấm Thu hút 8/10, Dễ nhìn 7/10 quá cao:** Bản chạy có trang chủ rỗng hình (`desk-home.png`), mở sách 0 dòng Kinh Thánh (`desk-exod.png`, `phone-exod.png`), vòng tròn méo (`phone-home.png`, `+page.svelte:127`), chấm tiến trình cắt cụt (`phone-exod.png`), `.sun-halo` lệch mặt trời (`Sketch.svelte:62`, `desk-exod.png`) và nút `(i)` chết (`desk-exod.png`). Chưa xứng 7–8/10.
- **Sai mã nguồn về `parseRef()`:** Codex nói `parseRef()` chỉ tìm sách hiện tại (ghi chú cũ `DESIGN.md:54`). Thực tế `search.ts:89-103,110-120` đã trả `{c,v,target}` (`kind:'reference'`) và `Workspace.svelte:226-230` đã `navigate('/${hit.book}?v=...')` (tôi tự đính chính lỗi trích nhầm nhánh này). `"Giăng 3:16"` gãy do 61 sách 404 (`page.server.ts:9`, `compact-build.mjs:37-38`).
- **Giữ thẻ kem sáng và `h1` 64–80px:** Trên `desk-home.png`/`phone-home.png`, thẻ kem chói (`+page.svelte:136`), ngược tinh thần *"đèn dầu"*; cụm đầu quá cao đẩy hải đồ 5 hành trình xuống dưới 900px. Cần hạ `h1` ~40–48px, dùng `--plate` viền hổ phách.
- **Lệch token màu, cỡ chữ chốt:** Codex đặt bảng tối riêng (`#25201B`, `#C9BDAA`) và chữ `21–22px` (`1.65–1.75`) thay vì `_base.css:6,17` (`#1A1714/#211D19`, `18.5px/1.85`; sẵn 5 nấc tới 24px ở `app.css:21,76-79`). Mặc định 22px làm hụt dòng ở 1440×779.
- **Sót lỗi thị giác nhỏ:** Chưa bắt vòng tròn méo (`phone-home.png`), `.sun-halo` lệch (`Sketch.svelte:62`), toast PWA màn đầu (`desk-home.png`) và màu cứng `#1d1b18` (`VerseBar.svelte:44`).

## 3. Điểm số sau khi đọc chéo

- **Thu hút: giữ 6/10** — bản sắc tốt nhưng màn đầu rỗng hình, nhiều lỗi thị giác.
- **Dễ nhìn: 5.5→6/10** — đồng ý 4 ảnh chưa hiện thân Kinh Thánh (nơi `Literata` tốt hơn trang tựa).
- **Dễ sử dụng: giữ 5/10** — hai bên đồng thuận; 61 sách 404, thiếu neo câu và bản đồ trôi chỗ đọc vẫn chặn trải nghiệm.

## 4. Hợp nhất 10 việc ưu tiên vòng 2

1. **Mở đọc 66 sách (chỉ chữ), giữ text compact:** Xóa ngõ cụt 61 sách 404. *Thử:* 390×844 tìm `dan so` mở Dân Số ch.1; từ Xuất tìm `Giăng 3:16` mở đúng câu (thường/compact), ẩn nút Bản đồ.
2. **Lưu & khôi phục neo theo câu:** Tránh trôi đầu sự kiện. *Thử:* Đọc Xuất 14:21, bấm Đọc tiếp từ Thư viện, đổi TT1925→KJV, tăng 2 cỡ chữ, F5; `#c14v21` luôn ở 1/3 trên vùng nhìn.
3. **Tách `previewJourney`, dựng Tờ hải đồ cột trái:** Xem bản đồ không mất chỗ đọc. *Thử:* Từ 14:21 tự chạy sk 22, đổi tuyến, gấp lại+F5 vẫn ở 14:21 và giữ tuyến; "Đọc từ đây" rồi Back về 14:21.
4. **Tách bìa sách, tranh 4:3 nguyên khung:** Hiện Kinh Thánh trước khi cuộn. *Thử:* Mở sk 21 thấy trọn tranh (không cắt nhân vật) + ≥6 dòng Xuất 14:1 (1440×900, 560×420), ≥3 dòng (1440×779, 390×844).
5. **Đầu trang 48px + sợi chỉ 2px, bỏ thanh đáy/nút nổi mobile:** Trả vùng đọc, đổi sách trực tiếp. *Thử:* 390×844 đầu trang 48px, 0 lớp che chữ/tranh, chạm tên sách đổi sách, Chi tiết chỉ hiện khi có `explain[id]`.
6. **Tái bố cục màn đầu Thư viện:** Tra nhanh 66 sách, lộ bản sắc bản đồ. *Thử:* 1440×900 và 390×844 thấy ô tìm, Đọc tiếp (ảnh 4:3+câu dừng, không chói), lối 66 sách, hải đồ SVG 5 hành trình, bỏ vòng tròn méo.
7. **Cột trái 6 hồi bung mở hồi đang đọc:** Thay 34 chấm vô danh 168px. *Thử:* Rộng 232/200px, gập `<1180px`, hàng ≥44px; người mới mở "Qua Biển Đỏ" không cần rê chuột dò chấm.
8. **Tinh gọn cột phải (2 nút tuyến, phiếu nhân vật, điểm dò 34%):** Nổi bật địa lý, bỏ Tự chạy/pips/`(i)` chết. *Thử:* Rộng 320/288px (gập `<960px` trả dải chặng về dòng chữ), đổi tuyến 1 chạm ghi "Phỏng đoán", phiếu nhân vật tại chỗ, cùng nơi không nhảy bản đồ.
9. **Bảng tối "đèn dầu" `_base.css`, dọn lỗi thị giác:** Dịu mắt ban đêm, đồng nhất sách in. *Thử:* Tối hệ thống=thủ công (`#1A1714/#211D19`), tương phản ≥4.5:1, xóa sọc 48px, `.sun-halo` đúng mặt trời, `VerseBar` theo token, 0 toast PWA đầu.
10. **Kiểm định tiếng Việt & bộ ảnh vòng 2:** Khóa tràn tên sách, cắt dấu, bản sáng. *Thử:* 0 cắt dấu/tràn đầu trang (`"Xuất Ê-díp-tô Ký"`, `"Đức Chúa Trời"`) ở 5 cỡ chữ; đủ ảnh sáng/tối (Thư viện, sk 21, Tờ hải đồ).
