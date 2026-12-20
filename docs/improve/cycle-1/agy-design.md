# Đánh giá UI/UX chu kỳ 1 — Hành Trình Kinh Thánh

**Vai trò:** Chuyên viên thiết kế UI/UX (ban cố vấn)  
**Cơ sở đối chiếu:** Thiết kế đã chốt ([docs/redesign/DESIGN.md](../../redesign/DESIGN.md), [docs/redesign/board/ROUND-3-DECISIONS.md](../../redesign/board/ROUND-3-DECISIONS.md)), 4 ảnh chụp bản chạy thực tế (`desk-home.png`, `desk-exod.png` ở 1440×900; `phone-home.png`, `phone-exod.png` ở 390×844) và mã nguồn giao diện hiện tại (`src/lib/ui`, `src/lib/features/*`, `src/routes`, `src/app.css`).

---

## 1. Chấm điểm 1–10 (dựa trên bản đang chạy)

- **Thu hút: 6 / 10**  
  Cặp phông `Literata` có chân và sắc nhấn mực son mang lại khí chất sách ký sự khá trang nhã, đồng thời tranh phác tay và bản đồ thu nhỏ ở cột phải (`desk-exod.png`) gợi được chất riêng của ứng dụng. Tuy nhiên, toàn bộ màn hình đầu của trang chủ (`desk-home.png`, `phone-home.png`) lại giống một tấm áp-phích chữ lớn trên nền xanh rêu tối — hoàn toàn không lộ một bức tranh minh họa, bản đồ hay bìa sách nào trên nếp gấp, khiến lời hứa *"An illustrated Bible atlas"* trở nên trống rỗng. Ngoài ra, nút CTA kem sáng phát quang chói gắt trên nền tối và vệt sáng mặt trời lệch chỗ góc trên phải của tranh (`desk-exod.png`, `phone-exod.png`) làm giảm hẳn độ tinh tế.

- **Dễ nhìn (chữ, tương phản, nhịp khoảng trắng): 5.5 / 10**  
  Vấn đề nặng nhất trên cả máy tính lẫn điện thoại (`desk-exod.png`, `phone-exod.png`) là nhịp khoảng trắng bị phá bởi trang tựa sách quá cao: vừa mở Xuất Ê-díp-tô Ký lên chỉ thấy **0 dòng Kinh Thánh**, nửa dưới tranh bị cắt ở đáy màn hình máy tính, còn trên điện thoại dòng `"1 MOSES IS CALLED"` bị thanh đáy cắt ngang đầu. Bảng màu tối xanh lục lạnh (`#17211e`/`#202c28`) xung khắc với màu đất nâu ấm của bản đồ và tranh vẽ tay, lại thêm nền đọc kẻ sọc dọc mỗi 48 px và chữ nhãn hồi nghiêng nhỏ (13 px) khá mờ ở cột trái. Trên điện thoại còn lộ hai lỗi thị giác rõ rệt: vòng tròn trang trí bị bóp thành hình bầu dục cao ngoằn ngoèo (`phone-home.png`) và chấm cam trên thước tiến trình bị mép đầu trang cắt cụt nửa trên (`phone-exod.png`).

- **Dễ sử dụng (lối vào, điều hướng, tìm, đọc tiếp): 5 / 10**  
  Trên trang chủ (`desk-home.png`, `phone-home.png`), thanh trên hoàn toàn thiếu ô tìm kiếm và lối vào nhanh 66 sách — người đọc muốn mở một sách cụ thể phải cuộn qua hết một màn hình hero rỗng hoặc bấm `"CONTENTS ⌄"`; thẻ đọc tiếp ở `phone-home.png` hiện đúng sách và sự kiện nhưng chưa có tranh gợi nhớ và chỉ lưu theo sự kiện chứ chưa neo câu. Trong trang đọc (`desk-exod.png`), cột trái chỉ là dãy 34 chấm vô danh không thấy tên sự kiện trong hồi đang đọc, cột phải lẫn cả nút `"PLAY THE JOURNEY"` lẫn chọn tuyến dạng thả xuống, còn bấm vào bản đồ nhỏ lại làm trôi trực tiếp vị trí đang đọc. Trên điện thoại (`phone-exod.png`), thanh đáy chiếm 60 px và cắt chữ, tên sách `"Exodus"` trên đầu trang không bấm đổi sách được, và trên toàn ứng dụng 61 sách chỉ có chữ vẫn là ngõ cụt không mở đọc được.

---

## 2. 8 vấn đề lớn nhất cản mục tiêu (xếp theo tác động)

### 1. Mở sách ra không thấy một dòng Kinh Thánh nào — trang tựa quá cao, đầu trang 64 px và thanh đáy điện thoại che chữ
- **Thấy ở đâu:** `desk-exod.png` (0 dòng Kinh Thánh, tranh mở đầu bị cắt mất nửa dưới ở mép 900 px, mẩu `.cue` `"Scroll to follow the journey"` đè lên chân nhân vật) và `phone-exod.png` (0 dòng Kinh Thánh, dòng `"1 MOSES IS CALLED"` bị thanh đáy `.dock` cao 60 px cắt ngang).
- **Vì sao hại:** Người lớn mở ứng dụng để đọc Kinh Thánh nhưng khung nhìn đầu tiên lại bị chiếm trọn bởi tiêu đề trang trí và khoảng trống (`padding: 15vh 0 10vh`), tạo cảm giác chậm chạp như trang giới thiệu sản phẩm. Trên điện thoại, thanh đáy chiếm `60px + safe-area` (tới ~94 px trên iPhone) và che cắt nội dung đọc, vi phạm trực tiếp quy tắc *"đầu trang 48 px, không nút nổi, không thanh đáy, không gì che chữ"* và phép thử nghiệm thu 1–2 trong `DESIGN.md`.
- **Đề xuất sửa:**
  - Thu gọn `.masthead` xuống cố định **`48px`** trên cả máy tính và điện thoại (hiện `64px` / `52px`), gắn sợi chỉ tiến trình **`2px`** chia khúc theo hồi sát mép dưới đầu trang thay cho thanh `.flat` cao `7px` đang cắt cụt chấm cam ở `phone-exod.png`.
  - Tách trang bìa/mục lục mở sách khỏi dòng đọc sự kiện: khi vào đọc sự kiện (kể cả sự kiện 1), bỏ đệm khổng lồ của `.frontis` (`clamp(3.5rem, 15vh, 9rem)`); đặt tranh mở đầu tỉ lệ **4:3** đúng kích thước đã chốt (**`560×420px`** ở màn cao `≥860px`, **`512×384px`** ở màn thấp hơn `860px`, `margin-bottom: 16px`), tựa sự kiện `h2` gọn (`clamp(1.75rem, 2.8vw, 2.25rem)`), lời dẫn tối đa 2 dòng để bảo đảm thấy **trọn tranh + ít nhất 3–6 dòng Kinh Thánh** ngay trước khi cuộn trên 1440×900 và 1440×779.
  - Gỡ bỏ hoàn toàn mẩu nhắc `.cue` (`"Scroll to follow the journey"`) và thanh đáy `.dock`. Trên điện thoại, gom nút Mục lục, tên sách bấm đổi được, Bản dịch, Tìm kiếm, Tùy chọn lên đầu trang `48px`; thay vị trí địa lý từ thanh đáy bằng dải chặng đường nhỏ có bản đồ tĩnh (`height: 64px`) nằm tự nhiên trong dòng đọc trước mỗi sự kiện (không che chữ).
- **File chính cần sửa:**
  - `src/lib/features/workspace/Workspace.svelte:220-254, 315-351, 359, 385-391, 434-482`
  - `src/lib/features/reader/Reader.svelte:367-402, 479-546`
  - `src/lib/features/journey/Thread.svelte:69-76, 197-201`

### 2. Màn hình đầu trang chủ rỗng hình ảnh sản phẩm, thiếu ô tìm kiếm và lối vào 66 sách
- **Thấy ở đâu:** `desk-home.png` (toàn bộ 1440×900 chỉ là tiêu đề lớn 3 dòng + 1 nút sáng `"Start with Genesis"` + `"CONTENTS ⌄"`, không có tranh, bản đồ hay sách nào khác) và `phone-home.png` (vòng tròn nền bị bóp thành hình bầu dục đứng, thẻ sách đầu tiên chỉ ló ~25 px sát đáy, thanh trên không có nút tìm kiếm).
- **Vì sao hại:** Người dùng mới vào không thấy ngay điểm hấp dẫn nhất của ứng dụng (tranh minh họa + bản đồ hành trình); người dùng quay lại muốn tìm nhanh một sách (vd *"dan so"*) hay tra câu không có ô tìm ở màn đầu (`TopBar` trang chủ không bật `onsearch`), phải cuộn qua hơn 1 màn hình mới gặp `LibraryBrowser`. Vòng tròn trang trí `width: min(680px, 90vw); height: 680px` không giữ tỉ lệ 1:1 nên biến dạng thành hình trứng trên điện thoại 390 px.
- **Đề xuất sửa:**
  - Nén phần mở đầu `.title-page` xuống tối đa ~`220px` trên máy tính (`padding: 28px 0 24px`, `h1` giảm từ `7.2rem` xuống `clamp(2rem, 3.6vw, 3rem)`, bỏ vòng tròn `::before` `680px` gây méo).
  - Đặt ngay **ô tìm sách & tham chiếu** (`height: 48px`, `max-width: 560px`, hỗ trợ gõ không dấu ra thẳng 66 sách hoặc `Giăng 3:16`) kèm nút nhảy nhanh tới mục lục 66 sách ngay trên màn hình đầu; đồng thời truyền `onsearch` vào `TopBar` trang chủ và hạ chiều cao `TopBar` xuống `48px`.
  - Thiết kế lại thẻ Đọc tiếp (`.ink`): thêm ảnh tranh thu nhỏ tỉ lệ 4:3 (`96×72px`) bên trái, dùng nền bề mặt giấy ấm (`--plate`: `#211D19` tối / `#F2ECE0` sáng) với viền `--fire-fill` `1.5px` thay vì khối kem sáng `#f0eadf` tỏa hào quang chói mắt trên nền tối.
  - Đưa dải hải đồ 5 hành trình và hàng thẻ sách minh họa đầu tiên lên lộ rõ ngay trong màn hình 1440×900 và 390×844 (không bị đẩy khuất dưới nếp gấp).
- **File chính cần sửa:**
  - `src/routes/+page.svelte:48-153`
  - `src/lib/features/shell/TopBar.svelte:52-59, 178-188`
  - `src/lib/features/library/LibraryBrowser.svelte:43-64`

### 3. Nền tối xanh rêu lạnh, sọc dọc 48 px sau chữ và hào quang mặt trời lệch vị trí làm mỏi mắt và giảm độ tinh tế
- **Thấy ở đâu:** Cả 4 ảnh chụp đều dùng bảng tối xanh rêu lạnh (`#17211e` / `#202c28`); `desk-exod.png` và `phone-exod.png` lộ rõ lưới sọc dọc cách nhau `48px` chạy xuyên nền đọc, và một vệt vàng mờ lơ lửng phía trên kim tự tháp bên phải dù mặt trời trong tranh nằm ở góc trên trái.
- **Vì sao hại:** Sắc xanh lục lạnh đối chọi với nền bản đồ nâu đất (`#383024` trong `src/lib/app/theme.ts:55`) và sắc ấm của tranh vẽ tay, không đem lại cảm giác tĩnh lặng *"đèn dầu"* khi người lớn đọc buổi tối. Sọc dọc lặp lại phía sau đoạn Kinh Thánh làm mắt phải tách chữ khỏi nền liên tục; vệt `.sun-halo` gắn cứng tọa độ `(330, 58)` trông như vết ố/lỗi đồ họa trên bầu trời.
- **Đề xuất sửa:**
  - Thay toàn bộ khối token tối trong `src/app.css` bằng bảng màu **"đèn dầu"** đã chốt (`docs/redesign/canvas/src/_base.css:5`): `--bg: #12100E`, `--surface: #1A1714`, `--surface-2: #211D19`, `--surface-3: #2B2620`, `--border: #342D26`, `--border-strong: #52483D`, `--text: #EFE8DC`, `--text-2: #BEB4A4`, `--text-3: #A0968A`, `--rubric: #E58A70`, `--accent: #86BACD`, `--fire: #E89B42`, `--paper: #211D19`, `--paper-dot: #342D26`. Gỡ pha xanh `color-mix(..., var(--accent) 10%)` ở `.margin` về thuần `var(--surface-2)` (`#211D19`).
  - Xóa hoàn toàn lớp sọc dọc `linear-gradient(90deg, ... 1px) 0 0 / 48px 100%` khỏi `.reader`, để nền cột chữ trơn sạch `var(--surface)`.
  - Sửa `.sun-halo` trong `Sketch.svelte`: chỉ vẽ vầng sáng khi cảnh có item `k === 'sun'` và đặt đúng tâm theo tọa độ `place(sunItem, rest)` thay vì gắn cứng `cx="330" cy="58"`; đồng thời giảm chấm lưới nền `.plate` (`radial-gradient`) ở chế độ tối xuống độ mờ ≤ `0.2` (hoặc ẩn hẳn) để bầu trời trong tranh mượt mắt.
- **File chính cần sửa:**
  - `src/app.css:80-149`
  - `src/lib/features/reader/Reader.svelte:463-466, 537-540`
  - `src/lib/scene/Sketch.svelte:47, 132-136`
  - `src/lib/features/workspace/Workspace.svelte:395`

### 4. Cột trái là dãy 34 chấm vô danh quá hẹp (168 px) — khó nhận biết sự kiện và khó bấm
- **Thấy ở đâu:** Cột trái của `desk-exod.png`: chỉ rộng `168px`, chữ tên hồi nghiêng `13px` khá mờ (`"VI The Tabernacle"` bị bóp xuống 2 dòng sát mép đáy), 34 vòng tròn nhỏ `4–7px` xếp dày dọc đường đứt nét mà không hiển thị tên bất kỳ sự kiện nào trừ khi rê chuột lên từng chấm.
- **Vì sao hại:** Với người lớn, 34 chấm vô danh có khoảng cách chỉ ~`21px` mỗi mục gây khó bấm, buộc phải dò chuột liên tục để biết mình đang ở đâu trong hồi hiện tại; đồng thời chưa phản ánh đúng cấu trúc mục lục mở theo hồi đã chốt ở vòng 3.
- **Đề xuất sửa:**
  - Tăng bề rộng cột trái lên **`232px`** ở màn `≥1440px` và **`200px`** ở `1180–1439px`; dưới `1180px` gập thành ngăn kéo mở từ đầu trang (đúng kích thước `ROUND-3-DECISIONS.md`).
  - Bỏ dãy 34 chấm vô danh trong `Thread.svelte`. Dựng danh sách **6 hồi** đứng yên (mỗi hàng hồi `min-height: 44px`, chữ `14.5px` serif rõ nét): **chỉ hồi đang đọc bung mở thành các hàng sự kiện** cao `≥44px` gồm số thứ tự, tên sự kiện (`15px` serif) và tham chiếu (`12.5px` UI), sự kiện hiện tại tô nền `--fire-soft` + chấm lửa bên trái; hồi đã qua mang dấu `✓`, hồi sắp tới ghi gọn số sự kiện (`6 sự kiện`).
  - Bỏ con số `34` trơ trọi ở chân cột trái và bỏ nút vòng tròn thừa trên đỉnh khi toàn cột đã đóng vai trò mục lục sống.
- **File chính cần sửa:**
  - `src/lib/features/journey/Thread.svelte:77-194`
  - `src/lib/features/workspace/Workspace.svelte:381, 456-459`

### 5. Cột phải ôm đồm thành phần thừa, ẩn lựa chọn tuyến sau menu thả xuống, nhân vật tĩnh và bản đồ nhỏ dính nút `(i)` chết
- **Thấy ở đâu:** Cột phải `desk-exod.png`: 6 vạch ngang `.pips` trùng lặp với tiến trình bên trái; biểu tượng `(i)` góc dưới trái bản đồ nhỏ dù khung bản đồ gắn `inert` không bấm được; nút `"PLAY THE JOURNEY"` ngay trong cột đọc; chọn tuyến là hộp thả xuống `"— Southern route ⌄"`; `"WHO WAS THERE"` chỉ là chữ phẳng; mục `"PASSAGE Exod 1:1–22"` thừa.
- **Vì sao hại:** Nút Tự chạy đặt cạnh văn bản khiến người đọc dễ bấm nhầm làm trang tự cuộn và bản đồ tự nhảy; giấu tuyến đường thay thế vào dropdown làm mất giá trị so sánh trực quan giữa các giả thuyết địa lý; dấu `(i)` không phản hồi tạo cảm giác nút hỏng; tên nhân vật không bấm được lãng phí dữ liệu nhân vật sẵn có.
- **Đề xuất sửa:**
  - Chốt bề rộng cột phải **`320px`** (`≥1440px`) và **`288px`** (`960–1439px`), gập dưới `960px` và trả dải chặng đường về trong cột chữ.
  - Gỡ khỏi `.margin`: dãy `.pips` (`Workspace.svelte:262-266`), nút `.auto` `"PLAY THE JOURNEY"` (`Workspace.svelte:272-275` — chuyển hẳn về Tờ hải đồ), và mục `PASSAGE` (`Workspace.svelte:296-299`).
  - Ẩn hoàn toàn nút attribution `(i)` trên bản đồ thu nhỏ bằng CSS `.map.compact :global(.maplibregl-ctrl-attrib) { display: none; }` (giữ ghi nguồn đầy đủ trên Tờ hải đồ lớn và chân trang).
  - Thay dropdown `RoutePicker` trong cột phải bằng **2 nút liền nhau** (`Segmented`, cao `38–44px`, full-width) nằm ngay dưới tên nơi chốn và dòng mức chắc chắn (`"Vị trí phỏng đoán"` / `"Cả một vùng"`).
  - Biến danh sách nhân vật thành các thẻ chip có chữ cái đầu (`min-height: 36px`), bấm vào mở **Phiếu nhân vật ngay trong cột phải** (kèm danh sách các sự kiện họ xuất hiện và nút *"← Về sự kiện"*), không mở popup đè lên Kinh Thánh.
- **File chính cần sửa:**
  - `src/lib/features/workspace/Workspace.svelte:258-311, 395-432`
  - `src/lib/features/stage/RoutePicker.svelte:13-43`
  - `src/lib/features/stage/MapView.svelte:645-652, 776-787`

### 6. Mở Tờ hải đồ làm mất chỗ đang đọc, và đổi bản dịch/cỡ chữ không giữ được câu đang đọc
- **Thấy ở đâu:** `desk-exod.png` (bấm minimap gọi `openPlate('map')`) và `phone-exod.png` (bấm thanh bản đồ đáy gọi `openPlate('map')`); trong mã `Workspace.svelte:179-183, 362` truyền chung một thực thể `{journey}` vào cả `Reader` lẫn `Stage`/`MapView`, còn `Reader.svelte:109-117` chỉ cuộn về đầu sự kiện khi đổi bản dịch.
- **Vì sao hại:** Khi đang đọc Xuất 14:21, người đọc chỉ muốn mở bản đồ lên xem thử tuyến đi tới sự kiện 22 hay bấm Tự chạy, nhưng hành động đó lập tức thay đổi `journey.index` khiến trang Kinh Thánh bên dưới bị kéo đi chỗ khác — đóng bản đồ lại là lạc mất đoạn đang đọc. Tương tự, khi người lớn đổi từ `TT1925` sang `KJV` hoặc tăng 2 cỡ chữ, văn bản nhảy tuột về đầu sự kiện thay vì giữ nguyên câu đang đọc.
- **Đề xuất sửa:**
  - Tách **`previewJourney`** độc lập cho Tờ hải đồ: khởi tạo bằng vị trí đọc hiện tại mỗi khi mở; mọi thao tác chạm ghim, kéo thước hồi, chọn danh sách, Tự chạy chỉ đổi `previewJourney`.
  - Bố trí bảng điều khiển Tờ hải đồ thành **cột đặc bên trái (`300px` trên máy tính)** — không nổi đè bản đồ — luôn hiển thị song song hai mốc **"Đang đọc"** (kèm nút quay về) và **"Đang xem"** cùng nút chính **"Đọc từ đây"** (`min-height: 44px`, màu mực chính). Chỉ bấm **"Đọc từ đây"** mới gọi `journey.goto(preview.index)` và ghi một mục lịch sử trình duyệt để bấm Back một lần quay đúng về câu cũ; riêng đổi tuyến giả thuyết vẫn lưu lại cho cả phiên đọc.
  - Trong `Reader.svelte`, theo dõi câu gần đỉnh vùng nhìn (`anchorVerse`) trước khi đổi bản dịch hoặc thay đổi `--reading-size`, rồi sau khi dựng lại văn bản cuộn neo chính xác về `#c{c}v{v}` ấy.
- **File chính cần sửa:**
  - `src/lib/features/workspace/Workspace.svelte:66, 179-183, 355-366`
  - `src/lib/features/stage/Stage.svelte:50-115`
  - `src/lib/features/reader/Reader.svelte:109-117, 172-215`

### 7. Tìm tham chiếu sang sách khác bị gãy âm thầm, 61 sách chỉ có chữ là ngõ cụt, và điện thoại không đổi sách trực tiếp được
- **Thấy ở đâu:** `Workspace.svelte:200-208` (chọn kết quả `hit.kind === 'reference'` như `"Giăng 3:16"` khi đang ở Xuất bị rơi vào nhánh `else journey.goto(hit.event)` với `event` là `undefined` → `NaN`); `LibraryBrowser.svelte:81-94` (61/66 sách chỉ là `<span>` không bấm được) + `page.server.ts:9` trả `404`; `phone-exod.png` (chữ `"Exodus"` ở đầu trang chỉ là văn bản tĩnh `.short`, không bấm mở bộ chọn sách được).
- **Vì sao hại:** Một ứng dụng đọc Kinh Thánh nhưng 92% số sách bị khóa *"Coming soon"* và tra một câu nổi tiếng ở sách khác lại không mở ra sẽ lập tức làm đứt mạch đọc hằng ngày của người lớn. Trên điện thoại, muốn chuyển sang sách khác buộc phải lùi ra trang chủ tốn thêm thao tác.
- **Đề xuất sửa:**
  - Sửa `onSearch` trong `Workspace.svelte:200-208`: bổ sung nhánh `if (hit.kind === 'reference') return navigate(`/${hit.book}?v=${hit.c}:${hit.v}`);` để mở đúng sách và cuộn tới đúng câu.
  - Bổ sung chế độ **Sách chỉ có chữ** trong `src/lib/content/page.server.ts` và `src/routes/[book]/+page.svelte`: nếu chưa có `bundle` minh họa, vẫn nạp `/text/<translation>/<id>.json`, dựng bố cục 2 cột trên máy tính (cột trái `232px` là lưới ô số chương `46×46px`, cột giữa văn bản `660px`, ẩn cột phải và nút Bản đồ) và 1 cột trên điện thoại; đổi toàn bộ 66 sách trong `LibraryBrowser.svelte:81-94` thành liên kết `<a href="/{b.id}">` (sách có minh họa mang dấu thoi `◆` mực son).
  - Bỏ điều kiện `!mobile` ở `Workspace.svelte:227` để `BookSwitcher` hoạt động trên cả điện thoại (nút `Exodus ⌄`, vùng chạm `44px` trên đầu trang `48px`).
- **File chính cần sửa:**
  - `src/lib/features/workspace/Workspace.svelte:200-208, 227-231`
  - `src/lib/features/library/LibraryBrowser.svelte:81-94`
  - `src/lib/content/page.server.ts:7-16`
  - `src/lib/features/shell/BookSwitcher.svelte:14-35`

### 8. Tín hiệu phụ gây nhiễu và sai ngữ cảnh: nhãn `"Picture, map, details"` sai sự thật, toast PWA nhảy ra ngay màn đầu, và `VerseBar` lệch bảng màu
- **Thấy ở đâu:** `phone-exod.png` (viên thuốc tối `"Picture, map, details"` dán đè góc dưới phải tranh dù sự kiện 1 của Xuất không hề có mục `details`); `desk-home.png` (toast `"✓ Ready to read offline. ×"` bật lên góc dưới phải ngay lần vào đầu tiên); `desk-exod.png` (giữa đầu trang là dấu thoi cam `7px` trơ trọi khi chưa cuộn sâu); `VerseBar.svelte:35` gắn cứng nền `#1d1b18` và chữ `#ffffff`.
- **Vì sao hại:** Hứa *"details"* nhưng bấm vào không có làm giảm niềm tin của độc giả lớn tuổi; thông báo kỹ thuật PWA nhảy ra ở giây đầu tiên làm phân tâm khỏi lời mời đọc sách; sự pha trộn nhiều bán kính bo góc (`3px`, `12px`, `14px`, `18px`, `999px`) và màu đen cứng `#1d1b18` làm giao diện thiếu nhất quán với ngôn ngữ sách in và đèn dầu.
- **Đề xuất sửa:**
  - Gỡ viên thuốc `.zoom` đè trên tranh (`Reader.svelte:385, 548-568`). Thay bằng thao tác chạm thẳng vào tranh để phóng lớn + dòng chú thích mảnh dưới khung tranh; chỉ hiện nhãn *"Có chi tiết từng bước"* khi `!!bundle.explain[e.id]`.
  - Không tự bật toast `"Ready to read offline"` ở lần tải đầu (`PwaStatus.svelte:50-58`); chỉ hiển thị thông báo khi mất mạng thực sự hoặc khi có bản cập nhật mới cần người dùng bấm tải lại.
  - Chuẩn hóa bo góc về 2 mức theo hệ thiết kế (`2–4px` cho khung tranh/bản đồ, `6px` cho nút/phiếu) và đổi màu cứng trong `VerseBar.svelte:35-72` sang token `--surface-2`/`--text` kèm viền `--border-strong` để hòa nhập hoàn toàn với giao diện đèn dầu.
- **File chính cần sửa:**
  - `src/lib/features/reader/Reader.svelte:385, 548-568`
  - `src/lib/app/PwaStatus.svelte:50-58, 90-112`
  - `src/lib/features/reader/VerseBar.svelte:32-72`

---

## 3. Ba "điểm nhấn" làm ứng dụng đáng nhớ hơn (không phá thiết kế đã chốt)

1. **Dòng chuyển chặng "nhật ký hành trình" có hướng la bàn và cự ly ước lượng**  
   Giữa hai sự kiện trong cột chữ (nơi thiết kế vòng 3 đã chốt giữ đúng một dòng mảnh `"A → B · phỏng đoán"`), bổ sung ký hiệu mũi tên hướng nhỏ và cự ly đường chim bay/đường bộ tính sẵn lúc build từ tọa độ GeoJSON (ví dụ: `↘ Đông Nam · ~65 km · Gô-sen → Su-cốt · phỏng đoán`). Bấm vào dòng này mở ngay Tờ hải đồ xem trước đúng chặng đó; nếu ở nguyên chỗ cũ chỉ hiện chấm lửa nhỏ (`"● Vẫn ở Núi Si-na-i"`). Chỉ cao `32px`, không chen tranh hay bản đồ thứ hai, nhưng giúp độc giả lớn tuổi cảm nhận ngay bước chân lịch sử đi về hướng nào và xa bao nhiêu.

2. **Thẻ "Đọc tiếp" mang tranh sự kiện + một câu Kinh Thánh đang dừng, cùng nét phác mở trang khi quay lại**  
   Trên trang Thư viện, thẻ Đọc tiếp (đã chốt có ảnh 4:3) hiển thị thêm đúng 1 dòng trích ngắn câu Kinh Thánh người dùng vừa dừng (in nghiêng `Literata`, ví dụ *"“Đức Giê-hô-va sẽ chiến đấu cho các ngươi…” — Xuất 14:14"*) kèm địa danh hiện tại. Khi bấm để tiếp tục đọc, bức tranh SVG `Sketch.svelte` của sự kiện đó khẽ hoàn thiện những nét mực cuối trong `0.6s` (tự tắt khi bật `prefers-reduced-motion`) như cảm giác mở lại đúng trang sổ tay có kẹp ruy-băng hôm qua.

3. **Gạch chân chấm mảnh cho địa danh & nhân vật trong dòng chữ, nối thẳng sang cột phải**  
   Trong đoạn Kinh Thánh, lần xuất hiện đầu tiên của địa danh và nhân vật thuộc sự kiện hiện tại được nhấn bằng nét gạch chân chấm rất dịu (`1px dotted`, màu xanh tekhelet cho địa danh, nâu xám cho nhân vật — đúng quy ước `.where`/`.who` trong `_base.css`). Chạm vào địa danh không bật hộp thoại che chữ mà làm nhấp sáng đúng ghim trên bản đồ cột phải (hoặc mở Tờ hải đồ xem trước trên điện thoại); chạm vào nhân vật thì lật cột phải sang Phiếu nhân vật. Mặt chữ giữ nguyên sự thanh sạch của trang Kinh Thánh in, nhưng mọi cái tên lịch sử đều "sống" ngay dưới đầu ngón tay.

---

## 4. Những gì đang làm tốt, phải giữ

- **Hệ chữ `Literata Variable` + `Be Vietnam Pro` tự host với dấu tiếng Việt chuẩn (`src/routes/+layout.svelte:3-8`, `src/app.css:7-13`):** Nét chữ có chân ấm áp, số câu `<sup>` màu mực son (`Reader.svelte:608-615`) và giãn dòng `1.88` tạo cảm giác sách in rất dễ chịu cho mắt người lớn đọc lâu.
- **Phong cách tranh phác nét tay (`Sketch.svelte`) và bản đồ in cổ điển (`MapView.svelte`, `theme.ts`):** Tranh vẽ nét mực kèm lớp màu loãng và hệ ký hiệu bản đồ phân biệt rõ chặng đã qua / sắp tới / tuyến thay thế / vị trí hiện tại màu trụ lửa tạo bản sắc rất riêng, khác biệt hẳn với các ứng dụng dùng ảnh stock hay bản đồ số thông thường.
- **Sự trung thực học thuật về địa lý (`certainty: 'low' | 'region'`, đa giả thuyết tuyến đường):** Cách ghi rõ *"Cả một vùng"*, thêm dấu `?` sau địa danh phỏng đoán trên bản đồ (`MapView.svelte:616-620`) và cho phép so sánh nhiều tuyến đường là điểm cộng lớn về chiều sâu với độc giả trưởng thành.
- **Bố cục ba cột trên máy tính và khối "Tiếp theo" gọi tên sự kiện ở chân cột phải (`desk-exod.png`, `Workspace.svelte:303-313`):** Trục đọc giữa với điều hướng hai bên và nút chuyển sự kiện tiếp theo ghi rõ số + tên sự kiện tạo nhịp lật trang rất tự nhiên, cần giữ trọn tinh thần này khi tinh gọn theo quyết định vòng 3.
- **Nền tảng kỹ thuật đọc bền vững và chu đáo:** Hỗ trợ đọc ngoại tuyến (PWA + bản đồ nền GeoJSON nội bộ + bản dịch có sẵn), tìm kiếm tiếng Việt không dấu (`normalize` trong `search.ts:30-38`), chép câu kèm tham chiếu & nguồn bản dịch, liên kết chia sẻ tới đúng câu (`?v=14:5-7`), bảng `SettingsMenu.svelte` đặt dòng mẫu chữ ở đáy để khi đổi cỡ chữ các nút điều khiển không bị xê dịch, cùng khả năng điều hướng bàn phím đầy đủ (`⌘K`, `roving tabindex`, `prefers-reduced-motion`).
