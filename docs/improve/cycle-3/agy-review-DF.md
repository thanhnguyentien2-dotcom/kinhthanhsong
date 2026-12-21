# Đánh giá UX phản biện — Lát D (Tờ hải đồ) & Lát F (Bố cục ba cột đọc)

Đối chiếu mã nguồn hiện hành với [DESIGN.md](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/docs/redesign/DESIGN.md), [ROUND-3-DECISIONS.md](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/docs/redesign/board/ROUND-3-DECISIONS.md), mục 3, 7, 8 của [agy-on-codex.md](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/docs/improve/cycle-1/agy-on-codex.md) và 6 ảnh chụp màn hình vòng 2.

---

## 1. Điểm số (so với nền vòng 1 ở mục 3 `agy-on-codex.md`: 6 / 6 / 5)

| Tiêu chí | Điểm | Nhận xét ngắn |
|---|---:|---|
| **Thu hút** | **7.5 / 10** | Bản sắc "sách ký sự có tờ hải đồ gấp" đã hình thành rõ: nền giấy ngà và chế độ tối "đèn dầu" (`#1A1714` / `#211D19`) dịu mắt, chữ `Literata` đọc rất êm, cột trái theo hồi và Tờ hải đồ cột đặc ra chất atlas in. Trừ điểm vì toast PWA che nút chính, mã màu bản đồ tự mâu thuẫn với thanh trên, và đường nét đứt mục lục bị lệch trục. |
| **Dễ nhìn** | **7.0 / 10** | Không còn cắt dấu tiếng Việt, tương phản sáng/tối tốt, mục lục theo hồi rõ ràng hơn hẳn 34 chấm vô danh. Trừ điểm do nhãn `Bờ biển Ma-đi-an ?` bị cắt cụt mép phải ở cả cột phải lẫn Tờ hải đồ điện thoại, thước hồi đè lên chữ `"Địa Trung Hải"`, danh sách bị cắt nửa dòng ở mép trên, dấu `·` dính chữ và toast PWA che kín nút `Tiếp theo`. |
| **Dễ dùng** | **6.0 / 10** | Kiến trúc tách `preview` khỏi `reading` đúng hướng, nhưng còn nhiều lỗi chặn nghiệm thu: bấm chấm ghim trên bản đồ không phản hồi, lịch sử `pushUrl`/`popstate` có race condition và hỏng khi Back/Forward nhiều bước, thiếu phiếu nhân vật cột phải, danh sách mobile bị bóp còn ~1 dòng, cùng nhiều lỗi bàn phím và ARIA. |

---

## 2. Danh sách lỗi (xếp theo mức nặng)

### Mức NẶNG (chặn nghiệm thu — bắt buộc sửa)

#### 1. Mã màu "Đang đọc" và "Đang xem" trên bản đồ đảo ngược & lẫn nhau so với chú thích Tờ hải đồ
- **Vị trí:** [MapView.svelte:139-146](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L139-L146), đối chiếu [ChartSheet.svelte:109-110](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L109-L110) và [ChartSheet.svelte:224-228](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L224-L228)
- **Bằng chứng ảnh:** `D-chart-desktop-light.png`, `D-chart-desktop-dark.png`, `D-chart-phone-light.png`, `D-chart-phone-dark.png`
- **Vấn đề:** Trên thanh đầu trang và thước hồi của Tờ hải đồ, quy ước là **chấm cam đặc (`--fire`) = Đang đọc**, **vòng xanh (`--accent`) = Đang xem**. Nhưng trên bản đồ `MapView`, `reading-ring` (Đang đọc) lại vẽ **vòng cam rỗng**, còn `token` (Đang xem) lại vẽ **chấm cam đặc + vòng cam mảnh**. Cả hai dấu trên bản đồ đều màu cam và đảo ngược hoàn toàn hình dạng so với chú thích phía trên, phá vỡ mục tiêu cốt lõi của lát D là phân biệt tức thì "Đang đọc" và "Đang xem".
- **Cách sửa:** Khi `readingIndex !== undefined` (chế độ xem trước của Tờ hải đồ), tách rõ màu trên bản đồ khớp 100% với thanh đầu trang và thước:
  - Nơi **Đang đọc**: chấm đặc màu trụ lửa (`p.fire`, viền `p.paper`), luôn hiển thị kể cả khi trùng nơi với Đang xem.
  - Nơi **Đang xem** (`token`): vòng tròn / chấm màu xanh tekhelet (`p.route` hoặc thêm token `p.accent` đồng nhất với `--accent`), viền `p.paper`. Khi trùng tọa độ, vẽ vòng xanh bao ngoài chấm cam để người dùng thấy rõ cả hai trạng thái.

#### 2. Chạm trực tiếp vào chấm ghim trên bản đồ không phản hồi; địa danh bị ẩn nhãn thì không thể chọn
- **Vị trí:** [MapView.svelte:261-278](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L261-L278), [MapView.svelte:312-315](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L312-L315)
- **Bằng chứng ảnh:** `D-chart-phone-light.png`, `D-chart-phone-dark.png` (chấm Su-cốt, Rê-phi-đim và hai chấm quanh Ê-lim lộ rõ nhưng không có nhãn)
- **Vấn đề:** Handler `onplace` chỉ gắn lên phần tử chữ DOM (`.place-label`), **không gắn lên lớp điểm `places` / `token` / `reading-ring` của MapLibre**. Do đó: (a) bấm đúng chấm tròn ghim (phép thử #4 `DESIGN.md`) không có tác dụng; (b) các ghim bị `declutter()` ẩn nhãn bằng `visibility: hidden` trở thành ghim chết hoàn toàn trên bản đồ.
- **Cách sửa:** Khi có `onplace`, đăng ký sự kiện `map.on('click', 'places', ...)`, `map.on('click', 'token', ...)` và `map.on('click', 'reading-ring', ...)` (hoặc `queryRenderedFeatures` trong bán kính ~22px để đủ vùng chạm 44px trên cảm ứng), đồng thời đổi `canvas.style.cursor = 'pointer'` khi `mouseenter` lớp `places`.

#### 3. Lỗi logic lịch sử trình duyệt, `popstate` và race condition 300ms khi "Đọc từ đây" → Back
- **Vị trí:** [Workspace.svelte:177-212](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L177-L212), [Workspace.svelte:269-284](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L269-L284), [BookView.svelte:15-16](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/BookView.svelte#L15-L16), [Reader.svelte:206-224](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/reader/Reader.svelte#L206-L224)
- **Vấn đề:**
  1. **Race condition debounce 300ms:** `readFromChart` đặt cờ `pushNext = true` và chờ `$effect` sau 300ms mới gọi `pushUrl`. Nhưng `Reader` cũng đang cuộn tới sự kiện mới và cập nhật `anchor`, làm reset bộ đếm 300ms thêm một lần nữa (tổng trễ ~450–600ms). Nếu người dùng bấm Back ngay, mục lịch sử mới chưa kịp tạo → trình duyệt thoát luôn khỏi sách. Ngoài ra tại mốc 300ms, `anchor` vẫn còn là câu của sự kiện cũ nên `localStorage` tạm lưu cặp `{e mới, c/v cũ}` lệch nhau.
  2. **Mất neo câu khi Back → Forward → Back, hoặc khi `backStack` trống sau F5:** Câu neo chỉ lưu trong mảng RAM `backStack` và bị cắt cụt (`backStack.slice(0, k)`) ở lần Back đầu tiên. Bấm Forward rồi Back lại lần 2 sẽ mất câu 14:21 và nhảy về đầu sự kiện 14:1. Nếu cuộn tay quay lại sự kiện 21 (khiến `syncUrl` ghi đè URL entry 1 thành `/Exod/ex-red-sea`) rồi bấm Back, `i === journey.index` ở dòng 206 khiến `historyTo` thoát sớm và không khôi phục câu 14:21.
  3. **`onPopState` bỏ qua `?h=` (giả thuyết tuyến), không đóng `ChartSheet`, và giả định không có `base` path:** Bấm Back trên Android khi Tờ hải đồ đang mở không gấp hải đồ mà lặng lẽ đổi bài đọc phía dưới dialog.
  4. **`historyTo` tái sử dụng `reader.revealVerse`:** Gây 2 tác dụng phụ: (a) luôn bật khung nhấp nháy cam 4 giây (`pinShown`) và cuộn mượt chậm như kết quả tìm kiếm; (b) với sách `coverage: 'partial'`, nếu câu đã neo có `table[c-1][v-1] < 0`, `revealVerse` return sớm và không quay về sự kiện `i`.
- **Cách sửa:**
  - Chốt mục lịch sử cũ và gọi `pushUrl` **ngay trong `readFromChart`** (không trì hoãn qua `pushNext` + `setTimeout`), đồng thời lưu `{ e, h, c, v }` vào **`history.state` / SvelteKit `page.state`** (`goto(url, { shallow: true, state: { e, h, c, v } })`) thay cho `backStack` RAM để Back/Forward nhiều lần đều khôi phục đúng câu và giả thuyết.
  - Khi `onPopState` chạy: đóng `chartOpen = false` nếu đang mở, khôi phục cả `h` từ `location.search` hoặc `history.state`, và bổ sung hàm `reader.restoreAnchor(eventIndex, anchor)` riêng (cuộn tức thì, không bật hiệu ứng `pinShown`, có fallback về `journey.goto(i)` nếu câu không nằm trong bảng sự kiện).

#### 4. Toast PWA che khuất hoàn toàn nút `Tiếp theo` ở đáy cột phải
- **Vị trí:** [PwaStatus.svelte:81-86](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/app/PwaStatus.svelte#L81-L86), đối chiếu [Workspace.svelte:441-462](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L441-L462)
- **Bằng chứng ảnh:** `F-read-desktop-light.png`, `F-read-desktop-dark.png`
- **Vấn đề:** Thông báo `"Có phiên bản mới của ứng dụng. [Tải lại] [×]"` nằm cố định ở `right: 24px; bottom: 22px; z-index: 70`, đè kín 100% nút `Tiếp theo` (hành động điều hướng chính ghim ở chân cột phải `.turn`), vi phạm trực tiếp nguyên tắc "không gì che chữ/nút" trong `DESIGN.md` và mục 4.9 `agy-on-codex.md`.
- **Cách sửa:** Không đặt toast góc dưới phải đè cột `.margin`. Chuyển toast về giữa mép dưới cột giữa (hoặc đặt `right: calc(var(--margin-w, 0px) + 20px)` trên màn `>= 960px`), hoặc đưa thông báo cập nhật gọn vào thanh đầu trang / menu Cài đặt.

#### 5. Thiếu "Phiếu nhân vật tại chỗ" trong cột phải (chưa đạt tiêu chí mục 8 `agy-on-codex.md` & `ROUND-3-DECISIONS.md`)
- **Vị trí:** [Workspace.svelte:431-436](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L431-L436)
- **Bằng chứng ảnh:** `F-read-desktop-light.png`, `F-read-desktop-dark.png`
- **Vấn đề:** Cả `ROUND-3-DECISIONS.md` ("phiếu nhân vật mở trong cột phải, có nút về sự kiện, không nổi trên chữ") và mục 8 `agy-on-codex.md` ("phiếu nhân vật tại chỗ") đều yêu cầu bấm vào tên nhân vật để xem tiểu sử trong cột phải. Hiện tại `.who-card` chỉ in chuỗi chữ tĩnh `Môi-se, Pha-ra-ôn, Dân Y-sơ-ra-ên` (`people.join(', ')`), không có tương tác dù `bundle.characters[id].summary` đã có sẵn trong [schema.ts:20-25](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/content/schema.ts#L20-L25).
- **Cách sửa:** Render từng nhân vật là một `<button type="button">` (dạng thẻ/liên kết gọn, có `white-space: nowrap` để không bị ngắt chữ xấu `Dân Y-sơ-ra-` / `ên`). Khi bấm, chuyển nội dung vùng `.notes` của cột phải sang phiếu nhân vật (tên, bí danh, `summary`, các sự kiện có mặt trong sách) kèm nút `← Quay lại sự kiện` ở đầu cột phải; tự đặt lại khi đổi sự kiện.

#### 6. Lỗi nghiêm trọng về Bàn phím & ARIA ở cả lát D lẫn lát F
- **Vị trí & chi tiết:**
  1. **Chọn tuyến cột phải ([Workspace.svelte:418-426](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L418-L426)):** Dùng `role="radiogroup"` và `role="radio"` nhưng **thiếu roving `tabindex` và thiếu `onkeydown` cho phím mũi tên**. Nghiêm trọng hơn: khi focus ở nút tuyến và bấm `←`/`→` (thao tác chuẩn của radiogroup), sự kiện nổi lên `Workspace.svelte:309-310` làm **nhảy sang sự kiện trước/sau** thay vì đổi tuyến!
  2. **Nút gấp hải đồ trên điện thoại mất tên truy cập ([ChartSheet.svelte:104-106](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L104-L106), [ChartSheet.svelte:289](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L289)):** Trên màn `<= 767px`, `.fold span { display: none; }` gỡ bỏ chuỗi `"Gấp hải đồ"` khỏi accessibility tree trong khi `<Icon>` là `aria-hidden="true"` → nút `<` có accessible name rỗng (`""`).
  3. **Phím tắt toàn trang rò rỉ khi Tờ hải đồ mở ([Workspace.svelte:296-315](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L296-L315)):** Kiểm tra ở dòng 302 chỉ chặn `paletteOpen || plateOpen`, **quên chặn `chartOpen || journeyOpen`**. Nếu focus rơi ra `body` (vd sau khi bấm nút `<`/`>` bị `disabled` ở đầu/cuối Tờ hải đồ), bấm `←`/`→`/`Home`/`End` sẽ **dời `journey` đang đọc** ở nền dưới! Phím `⌘K` (dòng 297) cũng chạy trước kiểm tra này và mở `CommandPalette` chồng lên Tờ hải đồ.
  4. **Khai báo `aria-keyshortcuts="Space"` giả ([ChartSheet.svelte:174](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L174)):** Nút `Tự chạy` khai báo `aria-keyshortcuts="Space"`, nhưng `ChartSheet.svelte` hoàn toàn không có listener nào bắt phím `Space` (và cũng không có phím `←`/`→` điều khiển `preview`).
- **Cách sửa:**
  - Cột phải `.routes`: áp dụng roving `tabindex={journey.hypothesis === h.id ? 0 : -1}` và `onkeydown` xử lý `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` kèm `e.preventDefault(); e.stopPropagation();` (hoặc tái dùng cơ chế của `Segmented.svelte`).
  - Nút `.fold`: thêm `aria-label={t('chartFold')}` trực tiếp lên `<button class="fold">` (hoặc thay `display: none` bằng style `.sr-only`).
  - `Workspace.svelte:302`: thêm `|| chartOpen || journeyOpen` vào điều kiện chặn (và chặn `⌘K` khi `chartOpen` hoặc đóng `chartOpen` trước khi mở bảng tìm).
  - `ChartSheet.svelte`: gắn `onkeydown` trên `.chart` xử lý `Space` (khi target không phải nút bấm/link/input) để gọi `preview.toggle()`, và `ArrowLeft`/`ArrowRight` để lùi/tiến `preview`.

#### 7. Danh sách sự kiện trên Tờ hải đồ điện thoại bị bóp nghẹt còn ~1 dòng khi mở
- **Vị trí:** [ChartSheet.svelte:296-303](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L296-L303)
- **Bằng chứng ảnh:** `D-chart-phone-light.png`, `D-chart-phone-dark.png`
- **Vấn đề:** Trên màn 390×844, `.panel` bị khóa `max-height: 54dvh` (~455px). Khi đóng danh sách, `.card` + `.routes` + `.foot` đã chiếm ~350–380px (~45% màn hình). Khi bấm `Danh sách` (`listOpen = true`), `.card` và `.routes` không hề thu gọn, khiến `.list.open` chỉ còn khe hẹp ~70–100px (vừa đúng 1–1.5 hàng cho 34 sự kiện), gần như không cuộn chọn được.
- **Cách sửa:** Khi `listOpen` bật trên điện thoại, nâng `.panel` lên `max-height: 76dvh` (hoặc ẩn tạm `.card` và `.routes` trong lúc duyệt danh sách, chỉ giữ một thanh tiêu đề gọn + `.list.open` + `.foot`).

---

### Mức TRUNG BÌNH (ảnh hưởng trực tiếp thị giác, bố cục và tính nhất quán)

#### 8. Nhãn địa danh `Bờ biển Ma-đi-an ?` bị cắt cụt mép phải trên cả Tờ hải đồ điện thoại lẫn bản đồ nhỏ cột phải
- **Vị trí:** [MapView.svelte:312](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L312), [MapView.svelte:385](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L385), [MapView.svelte:404-415](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L404-L415)
- **Bằng chứng ảnh:** `D-chart-phone-light.png`, `D-chart-phone-dark.png`, `F-read-desktop-light.png`, `F-read-desktop-dark.png`
- **Vấn đề:** Trên điện thoại (`overview` mode), `fitBounds` chỉ chừa `padding: Math.min(48, w * 0.08)` (~31px) trong khi nhãn `Bờ biển Ma-đi-an ?` nằm bên phải ghim ở rìa đông bản đồ → chữ bị cắt mất `?` và đè lên đường viền đôi. Trên bản đồ nhỏ cột phải (`compact` mode), chữ `Bờ biển Ma-đi-an ?` cũng bị cắt mất dấu `?` sát mép phải bo tròn.
- **Cách sửa:**
  - Trong `MapView`, với các địa danh nằm sát biên đông của `bounds` (hoặc tự động lật `anchor: 'right'` khi `project(p.coords).x > container.clientWidth - labelWidth - 16`), đẩy nhãn sang trái ghim thay vì để tràn ra ngoài khung.
  - Ở `compact` mode, nới giới hạn `padding.right` khi tính `cameraForBounds` cho điểm đích có nhãn bên phải.

#### 9. Thước hồi `.ruler` trên Tờ hải đồ không tương tác được và đè thẳng lên chữ `"Địa Trung Hải"` trên điện thoại
- **Vị trí:** [ChartSheet.svelte:14](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L14), [ChartSheet.svelte:183-190](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L183-L190), [ChartSheet.svelte:268-274](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L268-L274)
- **Bằng chứng ảnh:** `D-chart-phone-light.png`, `D-chart-phone-dark.png`, `D-chart-desktop-light.png`
- **Vấn đề:**
  1. Cả `DESIGN.md` ("ghim, thước hồi, danh sách, tự chạy chỉ đổi cảnh xem") lẫn chú thích dòng 14 của `ChartSheet.svelte` đều mô tả thước hồi là công cụ đổi cảnh xem, nhưng thực tế `.ruler` đặt `pointer-events: none; aria-hidden="true"` — chỉ để trang trí.
  2. Chú thích dòng 268 ghi "dải mảnh dưới đáy bản đồ", nhưng CSS lại đặt `top: 22px; left: 72px; right: 72px;`, khiến trên điện thoại thanh thước cắt ngang qua chữ `"Địa Trung Hải"`. Trên nền cát sáng (`D-chart-phone-light.png`), các đoạn hồi chưa tới gần như tiệp màu nền.
- **Cách sửa:** Biến các đoạn hồi (hoặc thanh thước) thành nút/slider tương tác được (`onclick` nhảy `preview` tới đầu hồi hoặc vị trí kéo), và đặt thước thành một dải gọn có nền mờ nhẹ hoặc tách khỏi mặt bản đồ (nằm ngay dưới thanh đầu trang `.bar` hoặc ghim sạch phía trên thước tỉ lệ), tránh hoàn toàn nhãn `"Địa Trung Hải"`.

#### 10. Đường nét đứt cột trái bị lệch tâm vòng tròn số sự kiện; highlight sự kiện đang đọc bất đối xứng
- **Vị trí:** [ActToc.svelte:94-103](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/outline/ActToc.svelte#L94-L103)
- **Bằng chứng ảnh:** `F-read-desktop-light.png`, `F-read-desktop-dark.png`
- **Vấn đề:** `.events` có `padding-left: 16px`, `.ev` có `padding-left: 8px`, vòng tròn `.ev .n` rộng `20px` → tâm vòng tròn nằm tại `16 + 8 + 10 = 34px`. Tuy nhiên `.events::before` đặt `left: 25px`, khiến đường nét đứt lệch ~8–9px sang mép trái các vòng số `18–22`. Ngoài ra dải tô nền `.ev.here` thụt lề trái 16px nhưng chạm sát mép phải cột.
- **Cách sửa:** Đổi `.events::before` thành `left: 33.25px;` (hoặc căn qua biến CSS chung `--rail`), và thêm `margin-right: 8px;` (hoặc kéo `padding-left` vào `.ev` thay vì `.events`) để nền `.ev.here` cân xứng hai bên.

#### 11. Lỗi ARIA & ngữ nghĩa tương tác trong cột trái `ActToc.svelte`
- **Vị trí:** [ActToc.svelte:17-20](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/outline/ActToc.svelte#L17-L20), [ActToc.svelte:52-60](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/outline/ActToc.svelte#L52-L60)
- **Vấn đề:**
  1. **Trình đọc màn hình đọc lặp số:** Dòng 55 viết `{g.to - g.from + 1}<span class="sr-only"> {t('tocCount', { n: g.to - g.from + 1 })}</span>` trong khi `tocCount` đã là `'{n} sự kiện'` → đọc thành `"IV Đồng vắng 4 4 sự kiện"`.
  2. **`aria-expanded` sai hành vi:** Nút tiêu đề hồi có `aria-expanded={now}` (thiếu `aria-controls`), nhưng bấm vào hồi đang mở không thu gọn mà nhảy ngược về đầu hồi (`journey.goto(g.from, true)`), dễ làm người đang đọc sự kiện 21 bị kéo ngược về sự kiện 18.
  3. **Bỏ sót sự kiện trước hồi đầu tiên:** Nếu sách có sự kiện trước hồi I (`acts[0].from > 0`), `ActToc.svelte:18` và `ChartSheet.svelte:50` đều lọc bỏ (khác với `Thread.svelte:25`), làm mất phần tử có `tabindex="0"` khi đang ở các sự kiện đó.
- **Cách sửa:** Bọc số hiển thị bằng `<span aria-hidden="true">{n}</span><span class="sr-only">{t('tocCount', { n })}</span>`; cho phép bấm tiêu đề hồi mở/đóng xem trước danh sách sự kiện của hồi đó (giữ nguyên `journey.index`) thay vì cưỡng bức nhảy trang, hoặc bỏ `aria-expanded` và vô hiệu hóa nhảy khi đã ở trong hồi đó; bổ sung nhánh gom sự kiện trước `acts[0].from` giống `Thread.svelte:25`.

#### 12. Hai cửa sổ bản đồ lớn song song làm phân mảnh mô hình "Tờ hải đồ xem trước"
- **Vị trí:** [Workspace.svelte:466-483](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L466-L483), [Stage.svelte:90-94](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/Stage.svelte#L90-L94), [Reader.svelte:539](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/reader/Reader.svelte#L539)
- **Vấn đề:** Bấm vào bản đồ cột phải mở `ChartSheet` (xem trước tách `preview`), nhưng bấm vào tranh đầu sự kiện (`"Tranh, bản đồ, chi tiết"`) lại mở `<Stage>` lightbox vẫn chứa tab `Bản đồ` và ô bản đồ PiP gắn thẳng vào `journey` đang đọc. Hai giao diện bản đồ lớn khác nhau cùng tồn tại gây nhiễu mô hình tư duy.
- **Cách sửa:** Tắt tab `map` và PiP bản đồ trong `<Stage>` khi mở từ `Workspace` (chỉ giữ xem Tranh lớn và Chi tiết từng bước; nếu cần mở bản đồ lớn thì đặt nút chuyển sang `ChartSheet`), và cập nhật nhãn nút trên tranh cho khớp.

#### 13. Danh sách sự kiện Tờ hải đồ desktop bị cắt nửa dòng ở mép trên & thiếu roving `tabindex`
- **Vị trí:** [ChartSheet.svelte:148-169](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L148-L169), [ChartSheet.svelte:246](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L246)
- **Bằng chứng ảnh:** `D-chart-desktop-light.png`, `D-chart-desktop-dark.png`
- **Vấn đề:** Ngay dưới khung chọn tuyến, dòng phụ `"Xuất 12:1–42 · Su-cốt"` của sự kiện 18 bị cắt ngang nửa chữ rất thô. Về bàn phím, dù đã có `rowKeys` (mũi tên lên/xuống), cả 34 nút `.row` đều có `tabindex` mặc định (`0`), buộc người dùng Tab 34 lần mới tới được nút `Tự chạy`.
- **Cách sửa:** Thêm `scroll-padding-top: 8px;` và một lớp mờ nhẹ 12px (`mask-image`) ở mép trên `.list` (tương tự `.notes` của cột phải); đặt `tabindex={i === idx ? 0 : -1}` cho `.row`.

#### 14. Chưa trả dải chặng đường về dòng chữ khi gập cột phải (`< 960px`) & còn giữ thanh đáy `.dock` ở 768–959px
- **Vị trí:** [Workspace.svelte:464-490](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L464-L490), [Workspace.svelte:643-650](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L643-L650)
- **Vấn đề:** Theo `DESIGN.md` và `ROUND-3-DECISIONS.md` ("dưới 960 px gập cột phải và trả dải chặng đường về dòng chữ; không thanh đáy"), nhưng ở dải rộng 768–959px ứng dụng vẫn hiện thanh đáy `.dock` cũ cao 64px và chưa có dải chặng đường / dòng chuyển địa lý `"A → B · phỏng đoán"` / `"Vẫn ở …"` trong dòng đọc.
- **Cách sửa:** Bỏ `.dock` ở 768–959px (đưa nút mở Tờ hải đồ lên đầu trang cùng nút Mục lục `.mid-only`) và hiển thị dải chặng đường địa lý trong `Reader` khi cột phải gập.

---

### Mức NHẸ (nên dọn gọn để đạt chất lượng xuất bản)

#### 15. Dấu chấm giữa `·` dính sát chữ trong tiêu đề `Tờ hải đồ· Xuất Ê-díp-tô Ký`
- **Vị trí:** [ChartSheet.svelte:108](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L108)
- **Bằng chứng ảnh:** `D-chart-desktop-light.png`, `D-chart-desktop-dark.png`
- **Vấn đề:** Svelte trim khoảng trắng đầu bên trong `<span class="book"> · {bundle.meta.title}</span>`, làm render ra `Tờ hải đồ· Xuất Ê-díp-tô Ký`.
- **Cách sửa:** Đặt khoảng trắng trước `<span>` hoặc dùng `&nbsp;· ` / `margin-left: 0.35em` trên `.book`.

#### 16. Focus ring nổi cứng ở nút `< Gấp hải đồ` ngay khi mở Tờ hải đồ bằng chuột/chạm
- **Vị trí:** [Sheet.svelte:34-37](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/ui/Sheet.svelte#L34-L37), [ChartSheet.svelte:104-106](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L104-L106)
- **Bằng chứng ảnh:** Cả 4 ảnh `D-chart-*.png` (trên điện thoại viền focus còn bị sát mép trên/trái màn hình)
- **Vấn đề:** `dialog.showModal()` tự động focus nút đầu tiên (`.fold`) làm hiện khung viền đậm ngay cả khi người dùng bấm bằng chuột/chạm.
- **Cách sửa:** Đặt `tabindex="-1"` cho `<dialog>` (hoặc hộp tiêu đề) và gọi `dialog.focus({ preventScroll: true })` khi mở (giữ focus trong dialog cho bàn phím, dùng `:focus-visible` chỉ hiện vòng focus khi nhấn Tab), đồng thời tăng `padding-left` ở `.bar` mobile hoặc dùng `outline-offset: -2px` cho `.fold` để không bị cắt mép.

#### 17. Rò rỉ vòng lặp `requestAnimationFrame` nếu rời trang khi đang "Tự chạy"
- **Vị trí:** [Workspace.svelte:62-66](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L62-L66), [Workspace.svelte:90](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L90)
- **Vấn đề:** `onDestroy` chỉ gọi `bookText.destroy()`, không gọi `journey.stop()` và `preview.stop()`.
- **Cách sửa:** Gọi `journey.stop(); preview.stop();` trong `onDestroy`.

#### 18. Cân đối thị giác nhỏ & dọn mã thừa
- **Nút chọn tuyến cột phải ([Workspace.svelte:418-425](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L418-L425)):** Trong `F-read-desktop-*.png`, `"Tuyến phía nam"` bị rớt 2 dòng còn `"Tuyến Ả Rập"` đứng 1 dòng; giảm nhẹ cỡ chữ (`0.8125rem`) hoặc padding ngang để cả hai nút cân nhau trên cùng một hàng. Trên Tờ hải đồ điện thoại (`D-chart-phone-*.png`), nên hiện thêm một dòng mô tả tuyến ngắn hoặc nhãn `phỏng đoán` để người dùng không bị mất ngữ cảnh so với desktop.
- **Tràn chữ thanh trên Tờ hải đồ mobile ([ChartSheet.svelte:292](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L292)):** `.stat` có `white-space: nowrap` nhưng thiếu `overflow: hidden; text-overflow: ellipsis`, dễ tràn ngang với tên viết tắt sách dài ở màn 360px.
- **Lệch thuật ngữ & mã thừa:**
  - [ActToc.svelte:60](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/outline/ActToc.svelte#L60) dùng `t('actN')` (`"Phần III"`) trong khi giao diện đã chuyển sang `"Hồi III"`.
  - [MapView.svelte:268](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/MapView.svelte#L268) dùng `chartPinOpen` (`"Xem sự kiện {t}"`) ghép với tên địa danh → đọc thành `"Xem sự kiện Bờ biển Ma-đi-an"` (nên đổi thành `"Xem sự kiện tại {t}"`).
  - [Workspace.svelte:306](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/workspace/Workspace.svelte#L306) sót `if (false) return;`, dòng 139 sót biến `actLabel` không dùng, dòng 183 sót chú thích mồ côi.
  - [ChartSheet.svelte:119](file:///Users/thanh/Work/kinh-thanh-song/.claude/worktrees/agent-a579fae13ade6ccb6/src/lib/features/stage/ChartSheet.svelte#L119) dùng `.replace(/ · $/, '')` nên đổi sang nối mảng để an toàn đa ngôn ngữ.

---

## 3. Kết luận

**CẦN SỬA**

Lát D và lát F đã đi đúng hướng thiết kế chốt (ba cột tĩnh trên máy tính, chế độ tối "đèn dầu", tách lớp `preview` của Tờ hải đồ khỏi `reading`), nhưng **chưa thể đạt nghiệm thu** trước khi xử lý dứt điểm 7 lỗi mức Nặng: đồng bộ lại mã màu Đang đọc / Đang xem trên bản đồ, bật bấm trực tiếp chấm ghim MapLibre, sửa race condition `pushUrl` và chuyển trạng thái Back/Forward sang `history.state`, gỡ toast PWA đè nút `Tiếp theo`, hoàn thiện phiếu nhân vật tại chỗ ở cột phải, sửa nhóm lỗi bàn phím/ARIA (radiogroup nhảy sự kiện, nút gấp mobile rỗng tên, rò phím tắt, `Space` chưa cài), và giải phóng chiều cao cho danh sách Tờ hải đồ trên điện thoại.
