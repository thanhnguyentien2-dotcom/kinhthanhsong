# Hành Trình Kinh Thánh

Đọc Kinh Thánh cùng bản đồ và dòng thời gian: sự kiện xảy ra ở đâu, ai có mặt, đường đi qua những nơi nào.
Ứng dụng dành cho cả Kinh Thánh; hiện có nội dung minh họa cho **Sáng-thế Ký** (26 sự kiện, từ tạo hóa đến xứ Ai Cập), **Xuất Ê-díp-tô Ký** (34 sự kiện, có đường đi), **Lê-vi Ký** (26 sự kiện về luật pháp tại núi Si-na-i), **Ru-tơ** (12 sự kiện tại Mô-áp và Bết-lê-hem) và **Ma-thi-ơ** (41 sự kiện, hành trình của Chúa Giê-xu từ Bết-lê-hem đến Ga-li-lê và Giê-ru-sa-lem). Mọi nội dung có bản tiếng Việt và tiếng Anh.

## Chạy thử

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # xuất site tĩnh ra ./build (prerender, nén br/gz)
npm run build:compact  # bản ít file cho hosting giới hạn số file (mặc định ≤ 1000, xem dưới)
npm run preview
npm run check      # kiểm tra kiểu TypeScript/Svelte
npm test           # test đơn vị (tìm kiếm, tách văn bản YouVersion), chạy bằng node:test
npm run validate   # kiểm tra nội dung (liên kết, hồi, cảnh, độ phủ câu) không cần chạy Vite
```

Khi `npm run dev`, mở `/scenes` để xem nhanh mọi cảnh vẽ phác của mọi sách (rê chuột để thấy hạt, bấm để vẽ lại).

Yêu cầu Node 22+. Văn bản và bản đồ nền đã có sẵn trong `static/`; chỉ chạy lại script khi cần:

```bash
npm run import:text            # nhập lại văn bản 1925 (cả 66 sách)
npm run import:text -- Num     # hoặc chỉ một số sách (bước nhập tự sửa lỗi chữ "ỳ" của nguồn: k" → kỳ)
npm run import:text -- kjv     # King James Version 1769 (tiếng Anh), nguồn github.com/wldeh/bible-api
npm run build:basemap          # tạo lại bản đồ nền từ Natural Earth
```

## Giao diện và điều hướng

- **Trang chủ**: trang tựa của cuốn sách (nút *Đọc tiếp* nhớ sách và sự kiện đọc gần nhất), các sách đã
  có minh họa hiện thành những tấm tranh dán kèm tiến độ đã đọc, và mục lục 66 sách lọc theo Cựu/Tân Ước hoặc tên.
- **Trang sách**: một cuốn sách minh họa cuộn liền mạch, không chia chế độ. Mở đầu là trang tựa của sách;
  mỗi sự kiện mở bằng tranh vẽ phác nằm ngay trong dòng chữ, rồi số thứ tự, tên, lời dẫn và đoạn Kinh Thánh.
  Cuộn tới đâu thì hành trình đi tới đó. Mép trái là *sợi chỉ hành trình* (mỗi sự kiện một mốc, bấm để tới);
  lề phải (≥ 1080 px) là ghi chú bên lề: bản đồ nhỏ, nơi chốn, nhân vật, đoạn Kinh Thánh, giả thuyết tuyến đường.
  Bấm vào tranh hoặc bản đồ để mở tấm phủ xem lớn với ba chế độ **Minh họa / Bản đồ / Chi tiết**.
- **Màn hình hẹp và điện thoại**: không có lề; thanh dưới có nút trước/sau, ô vị trí (mở bản đồ lớn) và nút
  mở danh sách Hành trình. Trên điện thoại sợi chỉ nằm ngang dưới thanh trên.
- **Tìm kiếm** (⌘K / Ctrl K hoặc `/`): sự kiện, địa danh, nhân vật, câu (`14:21`, `Xuất 2`) và tên sách;
  không phân biệt dấu ("moi se", "bien do").
- **Tùy chọn hiển thị** (nút Aa): ngôn ngữ Tiếng Việt/English, giao diện Sáng/Tối/Tự động, 5 cỡ chữ đọc,
  chữ có chân/không chân. Lưu cục bộ, áp dụng trước khi vẽ trang nên không nháy màu.
- Phím tắt: Cách = phát/dừng, ←/→ = sự kiện trước/sau, Home/End, `[` = ẩn/hiện mục lục.

## Ngôn ngữ và bản dịch

Ứng dụng đa ngôn ngữ ở cả giao diện lẫn nội dung; hiện có **tiếng Việt** (ngôn ngữ gốc) và **tiếng Anh**.
Danh sách ngôn ngữ nằm ở một chỗ: `src/lib/content/locale.ts`.

| Phần | Ở đâu |
|---|---|
| Chuỗi giao diện | `src/lib/app/locales/<mã>.ts` (thêm khóa vào `vi.ts`, TypeScript báo thiếu ở ngôn ngữ khác) |
| Nội dung gốc | `content/` (tiếng Việt) |
| Nội dung đã dịch | `content/locales/<mã>/`: `canon.json` (tên sách, nhóm), `places.json`, `characters.json`, `books/<OSIS>/{book,events,scenes,explain}.json` |

File bản dịch khóa theo id của nội dung gốc và chỉ chứa chữ (tọa độ, câu, cảnh vẽ dùng chung). Ví dụ
`content/locales/en/books/Exod/events.json`: `{ "events": { "ex-red-sea": { "title": "Crossing the Red Sea", "summary": "…" } } }`.
Các bước Chi tiết dịch theo đúng thứ tự: `labels`, `card.points`, `tags` là mảng cùng số phần tử với bản gốc.

- `npm run validate` báo **lỗi** khi bản dịch có id lạ hoặc lệch số bước/nhãn/ý, và liệt kê chỗ **còn thiếu**
  (chưa dịch thì app hiện bản gốc). Lỗi cấu trúc cũng làm build thất bại.
- Khi build, mỗi trang sách mang theo bản dịch của riêng những gì sách đó dùng; đổi ngôn ngữ áp dụng tại
  chỗ, không tải lại trang (`src/lib/content/localize.ts`).
- Ở ngôn ngữ khác, tên gốc tiếng Việt được giữ làm tên phụ nên tìm "Môi-se" hay "Moses" đều ra.
- Thêm một ngôn ngữ: thêm mã vào `LOCALES`, tạo `src/lib/app/locales/<mã>.ts` và `content/locales/<mã>/`.

Văn bản Kinh Thánh chọn riêng ở nút bản dịch đầu khung đọc. Có hai bản đi kèm ứng dụng, phạm vi công
cộng, không cần YouVersion: **Bản Truyền Thống 1925** (tiếng Việt, mặc định của giao diện tiếng Việt) và
**King James Version 1769** (tiếng Anh, mặc định của giao diện tiếng Anh; `static/text/kjv/`). Hai bản có
cùng cách chia chương/câu (31.102 câu, đã đối chiếu), nên mọi tham chiếu sự kiện dùng chung. Các bản khác
lấy qua [YouVersion Platform API](https://developers.youversion.com) khi có khóa trong `.env` (xem `.env.example`):

| Biến môi trường | Ý nghĩa |
|---|---|
| `VITE_YVP_APP_KEY` | khóa ứng dụng YouVersion; bỏ trống = chỉ có bản 1925 |

- Trình duyệt chỉ gửi 3 yêu cầu cùng lúc, chương đang đọc tải trước, chương đã tải được giữ suốt phiên.
  Tải lỗi (mất mạng, YouVersion giới hạn lượt gọi) thì dùng tạm bản có sẵn của ngôn ngữ đang chọn
  (KJV cho tiếng Anh, 1925 cho tiếng Việt) và **không tự tải lại**; người đọc bấm *Thử lại*.
- Bản có sẵn ngoài bản 1925 được tải như file tĩnh của site (một file mỗi sách) khi cần. Muốn đọc được
  hoàn toàn không có mạng (cả khi mở site lần đầu) cần thêm service worker (PWA), chưa làm.
- Danh sách bản dịch là những bản tài khoản đã được cấp phép (vào trang quản lý của YouVersion để
  chấp nhận thêm giấy phép, ví dụ bản tiếng Việt).
- Văn bản tải theo chương, giữ trong bộ nhớ của phiên, không lưu xuống máy. Dòng bản quyền của
  từng bản hiện ở cuối khung đọc.
- Đây là site tĩnh nên trình duyệt gọi API trực tiếp và **khóa nằm trong mã JS đã build**. Trước khi
  phát hành công khai, nên đặt một proxy nhỏ (vd Cloudflare Worker) giữ khóa ở phía máy chủ.
- Đánh số câu theo từng bản dịch; sự kiện vẫn tham chiếu theo đánh số của bản 1925 (với Xuất Ê-díp-tô Ký
  và Lê-vi Ký hai cách đánh số trùng nhau).

## Build cho hosting giới hạn số file

`npm run build:compact` cho bản build tối đa 1000 file (hiện khoảng 320):

- không sinh file nén sẵn `.br`/`.gz` (hosting tự nén khi trả về);
- chỉ giữ văn bản của các sách đã có nội dung (`static/text` có đủ 66 sách × 2 bản dịch);
- bỏ trang chỉ dùng khi phát triển (`/scenes`, `/models`) và file rác (`.DS_Store`);
- đếm lại và **báo lỗi nếu vượt giới hạn**, kèm thống kê theo thư mục. Đổi giới hạn:
  `BUILD_MAX_FILES=500 npm run build:compact`.

Mỗi sự kiện mới thêm 2 file (trang HTML và dữ liệu của nó), mỗi sách thêm 2 file văn bản.

## Cài như ứng dụng và đọc khi không có mạng (PWA)

App cài được lên màn hình chính (Chrome/Edge: nút Cài đặt trên thanh địa chỉ; iOS Safari: Chia sẻ › Thêm vào
MH chính). `static/manifest.webmanifest` khai báo tên, màu, biểu tượng (`npm run build:icons` tạo lại từ logo).

`src/service-worker.ts` (SvelteKit tự đăng ký, chỉ chạy ở bản build, không can thiệp khi `npm run dev`):

- **Lưu sẵn khi cài**: khung ứng dụng (JS, CSS, font Latin/tiếng Việt), trang chủ, trang các sách đã có nội
  dung cùng dữ liệu, bản đồ nền, biểu tượng, văn bản có sẵn (1925 và KJV) của các sách đó. Khoảng 7 MB.
- **Lưu khi mở**: trang từng sự kiện, ảnh phần Chi tiết, văn bản các sách khác.
- Offline, trang sự kiện chưa từng mở chuyển về trang của sách (app tự quay về chỗ đang đọc).
- Tile bản đồ trực tuyến và YouVersion không qua service worker (đã có đường lùi offline riêng).
- Mỗi bản build là một phiên bản cache; bản mới chờ người dùng bấm **Tải lại** trên thông báo
  "Có phiên bản mới" rồi mới thay, cache cũ bị xóa. Thông báo khác: đã sẵn sàng offline (lần đầu), mất/có mạng.
- Kiểm thử: `npm run build && npx vite preview`, mở trang một lần, rồi tắt máy chủ và tải lại.

## Cảnh vẽ phác

Cảnh không dùng file ảnh: mỗi cảnh trong `scenes.json` là danh sách hình có sẵn (`k`: núi, người,
đám đông, trụ lửa, tường nước…; Tân Ước có thêm thuyền, thập tự giá, mộ đá, con lừa, ngôi sao, máng cỏ, chén;
người có `halo` (vầng sáng) và các tư thế `teach`, `spread`) đặt trong khung 400 × 300. Nét tự vẽ ra khi vào sự kiện, rung nhẹ
như vẽ tay; `loop` cho chuyển động lặp (flicker, sway, drift, bob, flash, pulse); `from` là độ lệch
lúc bắt đầu đoạn đường, giảm dần về 0 khi đến nơi (vd biển rẽ ra khi trụ lửa đi qua).

Chế độ **Chi tiết** (bộ chuyển ở đầu khung minh họa) thay tranh phác một khung bằng bản giải thích nhiều
bước. **Chi tiết** dùng phong cách khác hẳn: nền tối như phòng trưng bày, ảnh thật và tranh cổ phạm vi
công cộng từ Wikimedia Commons, nhãn chỉ vào từng chi tiết, và thẻ thông tin (infographic) khi chưa có
ảnh phù hợp. Khai báo trong `content/books/<OSIS>/explain.json`:
`explain: { "<event-id>": { steps: [{ caption, photo?: {id,x,y,zoom}, card?, labels? }] } }`.

Ảnh khai báo trong `content/images.json` (id → tên file trên Commons). `npm run fetch:images` tải về,
nén WebP 1200 px vào `static/img/`, kiểm tra giấy phép (chỉ nhận phạm vi công cộng, CC0, CC BY, CC BY-SA)
và ghi tác giả, giấy phép vào `content/images.lock.json`; tên tác giả và liên kết hiện dưới mỗi ảnh,
bảng ghi công đầy đủ ở `static/img/CREDITS.md`. Cần cài `sharp` (đã có trong devDependencies); Wikimedia
giới hạn tốc độ tải nên script nghỉ giữa các ảnh và chạy lại thì tiếp tục chỗ dang dở.

Đồ họa được chọn tự động theo GPU, số nhân CPU, RAM, tùy chọn tiết kiệm dữ liệu và
“giảm chuyển động” của hệ thống. Thiết bị phù hợp dùng tới 1.500 hạt WebGL2 và nét rung
8 khung/giây; thiết bị yếu hoặc bật giảm chuyển động/tiết kiệm dữ liệu tắt hạt và nét rung.
Hành trình, lớp hạt và mô hình 3D cập nhật tối đa 30 khung/giây; khi đứng yên, mô hình
3D chỉ vẽ khi cần. Lớp hạt tự giảm số lượng khi khung hình chậm. Không cần chọn mức đồ họa thủ công.

## Bản đồ trực tuyến

Bản nền offline (`static/basemap`) luôn được vẽ trước. Khi có mạng, app phủ thêm lớp chi tiết
(`src/lib/map/online.ts`): bóng địa hình, bờ biển, sông suối, sa mạc. Mất mạng hoặc máy chủ tile
không với tới được thì tự quay về bản offline. Chỉ lấy lớp tự nhiên; đường sá, biên giới, tên hiện
đại và kênh đào bị bỏ để không lẫn với thời Kinh Thánh.

| Biến môi trường (`.env`) | Mặc định |
|---|---|
| `VITE_MAP_ONLINE=0` | tắt lớp trực tuyến, chỉ dùng offline |
| `VITE_MAP_VECTOR_URL` | `https://tiles.openfreemap.org/planet` (TileJSON, lược đồ OpenMapTiles) |
| `VITE_MAP_DEM_URL` | AWS Terrain Tiles, mã hóa terrarium |

Cả hai nguồn mặc định miễn phí, không cần khóa API; ghi nguồn đã có trong góc bản đồ.

## Công nghệ

| Phần | Chọn |
|---|---|
| Framework | SvelteKit 3 + Svelte 5 (runes), adapter-static |
| Bản đồ | MapLibre GL 6 (WebGL), tải động, worker đóng gói bằng Vite |
| Hình học | Turf (`along`, `length`) |
| Kiểm tra nội dung | Zod, chạy lúc build, không gửi xuống trình duyệt |
| Font | Literata (văn bản), Be Vietnam Pro (giao diện), tự host |
| Bản dịch trực tuyến | YouVersion Platform API (tùy chọn) |
| Test | `node:test` với `--experimental-strip-types`, không thêm thư viện |

Lưu ý SvelteKit 3: cấu hình nằm trong `vite.config.ts` và dùng `#lib/...` (khai báo trong `imports` của `package.json`) thay cho `$lib`.

## Cấu trúc

```
content/
  locales/en/             bản dịch tiếng Anh của mọi nội dung bên dưới (cùng cấu trúc, khóa theo id)
  canon.json              66 sách, nhóm sách (thư viện)
  places.json             danh bạ địa danh dùng chung mọi sách
  characters.json         nhân vật dùng chung mọi sách
  books/Exod/   (Lev/ cùng cấu trúc, không có routes.geojson vì cả sách ở Si-na-i)
    book.json             thông tin sách, khung bản đồ, các giả thuyết tuyến đường
    events.json           sự kiện: đoạn Kinh Thánh, địa điểm theo giả thuyết, nhân vật
    routes.geojson        đoạn đường của từng sự kiện, theo giả thuyết ('*' = chung)
    scenes.json           cảnh vẽ phác cho trang phải (sự kiện tham chiếu bằng trường "scene")
static/
  text/vi1925/<OSIS>.json văn bản Bản Truyền Thống 1925 (phạm vi công cộng)
  basemap/*.geojson       bản đồ nền offline (Natural Earth, phạm vi công cộng)
src/lib/
  app/                    cấp ứng dụng: settings (giao diện, cỡ chữ, ngôn ngữ, bản dịch), i18n + locales/ (chuỗi giao diện), theme
  ui/                     thành phần dùng chung: Icon, IconButton, Segmented, Popover, Sheet
  features/               mỗi tính năng một thư mục, chỉ phụ thuộc ui/, app/ và tầng dữ liệu
    shell/                TopBar, BookSwitcher, SettingsMenu
    library/              BookCard, LibraryBrowser (trang chủ)
    workspace/            Workspace (bố cục trang sách, đồng bộ URL/lưu vị trí), BookView
    reader/               Reader (văn bản, chọn câu), EventHeader, VerseBar
    stage/                Stage (tranh / bản đồ / chi tiết), MapView, RoutePicker
    player/               Player (phát, thanh tiến trình theo hồi)
    outline/              Outline (mục lục sự kiện)
    search/               search.ts (hàm thuần, có test), CommandPalette
    translation/          youversion.ts (API + tách câu, có test), translations (danh mục, tải theo chương), TranslationPicker
  content/                schema, loader (glob + kiểm tra chéo), locale, localize (ghép bản dịch), hàm tra cứu
  engine/                 journey (trạng thái trung tâm), quality (mức đồ họa), persist, marks
  scene/, scene3d/, map/  hình vẽ phác, mô hình 3D, lớp bản đồ trực tuyến
src/routes/
  +page                   trang chủ và thư viện
  [book]/, [book]/[event] trang sách và trang từng sự kiện (prerender)
```

### Cách các phần đồng bộ

`Journey.progress` chạy liên tục từ 0 đến (số sự kiện − 1). Giá trị nguyên `i` = đã đến sự kiện `i`;
giữa `i−1` và `i` = đang đi trên đoạn đường của sự kiện `i`. Bản đồ, thanh thời gian và văn bản
chỉ đọc trạng thái này, nên không bao giờ lệch nhau.

Mỗi khung hình, bản đồ chỉ đổi `line-gradient` của đoạn đang vẽ và vị trí chấm trụ lửa; layer và
dữ liệu đường chỉ tính lại khi đổi sự kiện hoặc giả thuyết.

## Liên kết và trạng thái

Mỗi sự kiện có một địa chỉ riêng và một trang tĩnh riêng (`/Exod/ex-red-sea`, thêm `?h=arabia` cho
giả thuyết khác), nên liên kết chia sẻ có tiêu đề và mô tả đúng sự kiện. Chia sẻ một câu:
`/Exod/ex-red-sea?v=14:5-7` (cuộn tới câu và nhấn mạnh vài giây). Liên kết cũ dạng `?e=` vẫn dùng được.
Mở lại không kèm địa chỉ sự kiện thì tiếp tục chỗ đã đọc (lưu cục bộ, gồm cả tốc độ phát). Tham số sai
bị bỏ qua. Ghi chú: mỗi trang sự kiện nhúng cả văn bản sách (khoảng 65 KB sau khi nén brotli), đổi lại
mở thẳng liên kết là có ngay chữ; bản build lớn hơn tương ứng.

Chọn chữ trong khung đọc (hoặc chạm một câu) hiện thanh thao tác: **Chép** (kèm tên sách chương câu),
**Chia sẻ** (liên kết tới câu), **Tô màu** (lưu cục bộ, không gửi đi đâu). Bàn phím: Tab vào khung đọc
dừng ở một câu; ↑/↓ đi giữa các câu, Enter chọn, Esc đóng thanh. Thanh thời gian chia thành các **hồi** khai báo trong `book.json`
(`acts`: `id`, `title`, `start` = id sự kiện đầu hồi); bấm tên hồi để nhảy tới đó.

`coverage: "full"` trong `book.json` bắt buộc mọi câu của sách thuộc đúng một sự kiện: thiếu hay trùng
câu đều làm build và `npm run validate` thất bại (báo rõ, vd "câu chưa thuộc sự kiện nào: 5:21-23").

## Thêm một sách mới

1. Tạo `content/books/<OSIS>/book.json` (mã OSIS xem `canon.json`, ví dụ `Num`, `Mark`).
2. Thêm `events.json` và `routes.geojson`; địa danh, nhân vật mới thêm vào file dùng chung.
3. `npm run dev`. Sách tự xuất hiện trong thư viện. Sai id địa danh, nhân vật, giả thuyết hoặc câu
   vượt quá số câu của chương sẽ báo lỗi rõ ràng và làm build thất bại.

## Lưu ý nội dung

- Tọa độ và tuyến đường hiện là **phác thảo minh họa**. Cần đối chiếu với OpenBible.info
  (CC-BY, ghi nguồn) hoặc atlas học thuật trước khi phát hành.
- Tên riêng theo bản 1925; `aliases` giữ cách gọi trong các bản dịch khác để tìm kiếm.
  Muốn dùng bản dịch Công giáo cần xin phép Nhóm Phiên Dịch CGKPV.

## Việc tiếp theo

- `/editor` (chỉ khi dev): click bản đồ để tạo địa danh, vẽ tuyến, xuất JSON.
- Quiz chạm bản đồ, ôn tập FSRS, lưu tiến độ bằng IndexedDB (Dexie).
- Cảnh Rive cho các sự kiện then chốt (trường `scene` đã có trong schema).
- PWA offline.
