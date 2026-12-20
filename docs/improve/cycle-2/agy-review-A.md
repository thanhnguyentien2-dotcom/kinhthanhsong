# Review chéo lát A (vòng 2)

Đối chiếu `A.diff`, `_base.css`, `DECISIONS.md` và 6 ảnh trước/sau. Bảng tối đèn dầu ấm dịu hơn nền xanh rêu cũ, nhưng có hồi quy trên điện thoại và vài token lệch chuẩn.

## Mục 1–7

1. **Bảng màu đèn dầu & giấy bông (`app.css`, `app.html`, `manifest.webmanifest`) — Chưa đạt:** Nền chính ấm, `theme-color` khớp `#faf6ee`/`#1a1714`, nhưng còn token lệch `_base.css` và cột phải `A-desk-dark.png` vẫn ám xanh.
2. **Xóa sọc dọc 48 px (`Reader.svelte`) — Đạt:** Nền đọc phẳng sạch trên cả 4 ảnh.
3. **Sửa `.sun-halo` (`Sketch.svelte`) — Đạt:** Quầng sáng ôm đúng mặt trời góc trên trái ở cả 4 ảnh, hết vệt vàng trôi trên kim tự tháp.
4. **Token hóa `VerseBar.svelte` — Chưa đạt:** Bỏ màu cứng, nút đánh dấu đủ tương phản, nhưng desktop tối dùng `--bar-bg: var(--text)` thành thanh kem sáng `#efe8dc` chói mắt.
5. **Dọn toast PWA (`PwaStatus.svelte`) — Đạt:** Bỏ `offlineReady` lần đầu; mất mạng tự ẩn sau 6 s, có mạng sau 2,5 s.
6. **Chấm tiến trình điện thoại (`Thread.svelte`) — Chưa đạt:** Chấm cam hết bị cắt nhờ `clamp(7px, ...)`, nhưng lộ vệt nền dưới đầu trang.
7. **Ẩn nút `(i)` bản đồ nhỏ (`MapView.svelte`) — Đạt:** Biến mất gọn trên `A-desk-dark.png` và `A-desk-light.png`.

## Lỗi hồi quy

- **Dải màu lộ dưới đầu trang điện thoại (`A-phone-light.png`, `A-phone-dark.png`):** `.flat` thêm `margin-top: 6px` trên nền trong suốt, lộ nền `.book` (`var(--desk)`) thành dải `#d4cbb8` (sáng) / `#0d0b0a` (tối) dày ~13 px; viền `box-shadow` màu `--surface` quanh chấm cam lạc lõng trên nền sáng và sát mép trên (bán kính + viền 6,5 px > 6 px).
- **`VerseBar` chói ban đêm (qua diff):** Desktop tối đảo thành `#efe8dc`, trái tinh thần đèn dầu.
- **Cột phải ám xanh (`A-desk-dark.png`, `A-desk-light.png`):** `Workspace.svelte:557` vẫn trộn `var(--accent) 10%` vào `.margin`, lộ lệch tông bên nền đèn dầu ấm.

## Token lệch `_base.css`

- `--desk`: `#d4cbb8`/`#0d0b0a` (chuẩn `#EDE7DA`/`#12100E`).
- `--paper` (tranh): `#f5eddb`/`#2b2620` (chuẩn `--plate`: `#F2ECE0`/`#211D19`).
- `--accent-text` tối: `#9cc7d7` (chuẩn `--tek`: `#86BACD`).
- `--fire`: chỉ có `--fire-fill` (`#d9822b`/`#e89b42`), thiếu `--fire` chữ (`#B9670F`/`#EDA24C`).
- `--overlay`: `rgb(36 28 20 / 0.45)` / `rgb(0 0 0 / 0.55)` (chuẩn `rgb(31 24 16 / .5)` / `rgb(0 0 0 / .62)`).
- `--reading-size`: còn `1.0625rem` (17 px), chưa theo `18.5px/1.85` trong `_base.css` và `DECISIONS.md` (chốt nếu dời lát E).

## Kết luận: CẦN SỬA

1. **`Thread.svelte`:** Bỏ `margin-top: 6px` ở `.flat`; đặt `background: var(--surface)` và chừa đệm trong phía trên ≥ 7 px cho đường/chấm để xóa dải `--desk`.
2. **`app.css`:** Chỉnh khớp `_base.css`: `--desk` (`#ede7da`/`#12100e`), `--paper` (`#f2ece0`/`#211d19`), `--accent-text` tối (`#86bacd`), `--overlay` (`rgb(31 24 16 / 0.5)` / `rgb(0 0 0 / 0.62)`), tách `--fire` chữ (`#b9670f`/`#eda24c`).
3. **`VerseBar.svelte`:** Desktop tối dùng nền `--surface-3` (`#2b2620`), viền `1px solid var(--border-strong)`, chữ `--text` thay `#efe8dc`.
4. **`Workspace.svelte` (hoặc giao lát F):** Đổi `.margin` về thuần `var(--surface-2)`, bỏ pha `var(--accent) 10%`.
