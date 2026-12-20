# Đọc chéo vòng 1: agy phản hồi codex

Đối chiếu [codex-design.md](./codex-design.md), [agy-design.md](./agy-design.md), 4 ảnh `shots/*.png`, tài liệu chốt (`DESIGN.md`, `ROUND-3-DECISIONS.md`, `_base.css`) và mã nguồn.

## 1. Điểm đồng nghiệp đúng mà tôi bỏ sót

- **Chốt build cho 61 sách chỉ chữ:** Codex bắt trúng hai điểm tôi thiếu: `scripts/compact-build.mjs:37-38` xóa text sách chưa minh họa và `src/routes/[book]/+page.server.ts:5-9` chỉ prerender `availableBookIds()`. Thiếu hai sửa đổi này, bản `compact` vẫn gãy.
- **Nâng "neo theo câu" lên P0:** Tôi chỉ nhắc lướt thẻ Đọc tiếp thiếu câu; codex chỉ thẳng `src/lib/engine/persist.ts:4-7,37-56` (chỉ lưu `{ book, e }`), đề xuất debounce 300–500 ms, khôi phục vào 1/3 trên khung nhìn và tương thích dữ liệu cũ.
- **Bằng chứng tiếng Việt & chế độ sáng:** 4 ảnh đều tiếng Anh, tối và chưa hiện thân Kinh Thánh; codex đúng khi yêu cầu kiểm tra tràn `"Xuất Ê-díp-tô Ký"` trên đầu trang 390 px, cắt dấu ở 5 cỡ chữ và chụp bộ ảnh đối chứng vòng 2.
- **Chi tiết kỹ thuật bổ sung:** Lộ trình 3 đợt (P0 → P1 → bản sắc), kiểm tra cắt nhân vật SVG khi đổi tranh 16:10 → 4:3, và điểm dò cột phải `34%` (tối đa `320px`, trễ `120ms`, cùng nơi giữ khung bản đồ).

## 2. Điểm KHÔNG đồng ý (lý do và dẫn chứng)

- **Điểm Thu hút 8/10 và Dễ nhìn 7/10 quá cao:** Bản đang chạy có trang chủ rỗng hình (`desk-home.png`), mở sách 0 dòng Kinh Thánh (`desk-exod.png`, `phone-exod.png`), vòng tròn méo (`phone-home.png`, `src/routes/+page.svelte:127`), chấm tiến trình cắt cụt (`phone-exod.png`), `.sun-halo` lệch mặt trời (`src/lib/scene/Sketch.svelte:62`, `desk-exod.png`) và nút `(i)` chết (`desk-exod.png`). Chưa xứng 7–8/10.
- **Nhận định sai mã nguồn về `parseRef()`:** Codex nói `parseRef()` chỉ tìm trong sách hiện tại (chép ghi chú cũ `DESIGN.md:54`). Thực tế `src/lib/features/search/search.ts:89-103,110-120` đã trả `{ c, v, target }` (`kind: 'reference'`) và `src/lib/features/workspace/Workspace.svelte:226-230` đã gọi `navigate('/${hit.book}?v=...')` (tôi tự đính chính trích nhầm nhánh này trong bài mình). `"Giăng 3:16"` gãy do 61 sách trả 404 (`src/lib/content/page.server.ts:9`, `scripts/compact-build.mjs:37-38`).
- **Giữ thẻ kem sáng và `h1` 64–80 px:** Trên `desk-home.png`/`phone-home.png`, thẻ kem chói gắt (`+page.svelte:136`), ngược tinh thần *"đèn dầu"*; cụm mở đầu quá cao đẩy hải đồ 5 hành trình xuống quá nếp gấp 900 px. Cần hạ `h1` về ~40–48 px và dùng nền `--plate` viền hổ phách.
- **Lệch token màu & cỡ chữ chốt:** Codex đặt bảng tối mới (`#25201B`, `#C9BDAA`) và thân chữ `21–22 px` (`line-height 1.65–1.75`) thay cho `docs/redesign/canvas/src/_base.css:6,17` (`#1A1714/#211D19`, `18.5px/1.85`; có sẵn 5 nấc tới 24 px ở `src/app.css:21,76-79`). Mặc định 22 px làm hụt số dòng ở 1440×779.
- **Bỏ sót lỗi thị giác nhỏ:** Chưa bắt vòng tròn méo (`phone-home.png`), `.sun-halo` lệch (`Sketch.svelte:62`), toast PWA màn đầu (`desk-home.png`) và nền cứng `#1d1b18` ở `src/lib/features/reader/VerseBar.svelte:44`.

## 3. Điểm số sau khi đọc chéo

- **Thu hút: giữ 6/10** — bản sắc tốt nhưng màn đầu rỗng hình và còn nhiều lỗi thị giác.
- **Dễ nhìn: tăng 5.5 → 6/10** — đồng ý với codex rằng 4 ảnh chưa hiện thân Kinh Thánh (nơi `Literata` đọc tốt hơn trang tựa).
- **Dễ sử dụng: giữ 5/10** — hai bên đồng thuận; 61 sách 404, thiếu neo câu và bản đồ trôi chỗ đọc vẫn là nút thắt lớn.

## 4. Hợp nhất 10 việc ưu tiên vòng 2

1. **Mở đọc 66 sách (chỉ chữ) & giữ text compact** — xóa ngõ cụt 61 sách 404 — *Thử:* ở 390×844 tìm `dan so` mở Dân Số ch.1, từ Xuất tìm `Giăng 3:16` mở đúng câu ở build thường & compact, ẩn nút Bản đồ.
2. **Lưu & khôi phục neo theo câu** — tránh trôi đầu sự kiện — *Thử:* đọc Xuất 14:21, về Thư viện bấm Đọc tiếp, đổi TT1925→KJV, tăng 2 cỡ chữ, F5; `#c14v21` luôn ở 1/3 trên khung nhìn.
3. **Tách `previewJourney` & Tờ hải đồ cột trái** — xem/tự chạy bản đồ không mất chỗ đọc — *Thử:* từ 14:21 tự chạy sk 22, đổi tuyến, gấp lại + F5 vẫn ở 14:21 & giữ tuyến; "Đọc từ đây" rồi Back về 14:21.
4. **Tách bìa sách & tranh 4:3 nguyên khung** — đưa Kinh Thánh lên trước khi cuộn — *Thử:* mở sk 21 thấy trọn tranh (không cắt nhân vật) + ≥ 6 dòng từ Xuất 14:1 (1440×900, 560×420), ≥ 3 dòng (1440×779, 390×844).
5. **Đầu trang 48 px + sợi chỉ 2 px, bỏ thanh đáy & nút nổi mobile** — trả vùng đọc, đổi sách trực tiếp — *Thử:* 390×844 đầu trang 48 px, 0 lớp cố định che chữ/tranh, chạm tên sách đổi sách, Chi tiết chỉ hiện khi có `explain[id]`.
6. **Tái bố cục màn đầu Thư viện** — tra nhanh và lộ bản sắc bản đồ — *Thử:* 1440×900 và 390×844 thấy ô tìm, Đọc tiếp (ảnh 4:3 + câu dừng, không chói), lối vào 66 sách, hải đồ SVG 5 hành trình, bỏ vòng tròn méo.
7. **Cột trái 6 hồi bung mở hồi đang đọc** — thay 34 chấm vô danh 168 px — *Thử:* rộng 232/200 px, gập `<1180px`, hàng ≥ 44 px; người mới mở "Qua Biển Đỏ" không cần rê chuột dò chấm.
8. **Tinh gọn cột phải (2 nút tuyến, phiếu nhân vật, điểm dò 34%)** — nổi bật địa lý, bỏ Tự chạy/pips/`(i)` chết — *Thử:* rộng 320/288 px (gập `<960px` trả dải chặng về dòng chữ), đổi tuyến 1 chạm ghi "Phỏng đoán", mở phiếu nhân vật tại chỗ, cùng nơi bản đồ đứng yên.
9. **Bảng tối "đèn dầu" `_base.css` & dọn lỗi thị giác** — dịu mắt ban đêm — *Thử:* tối hệ thống = thủ công (`#1A1714/#211D19`), tương phản chữ nhỏ ≥ 4.5:1, xóa sọc 48 px, `.sun-halo` đúng mặt trời, `VerseBar` theo token, 0 toast PWA lần đầu.
10. **Kiểm định tiếng Việt & chụp bộ ảnh đối chứng vòng 2** — khóa lỗi tràn tên sách, cắt dấu, bản sáng — *Thử:* 0 cắt dấu/tràn đầu trang với `"Xuất Ê-díp-tô Ký"`, `"Đức Chúa Trời"` ở 5 cỡ chữ; đủ ảnh sáng/tối (Thư viện, sk 21, Tờ hải đồ).
