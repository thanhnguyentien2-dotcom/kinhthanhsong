# Hành Trình Kinh Thánh

Đọc Kinh Thánh cùng bản đồ và dòng thời gian: sự kiện xảy ra ở đâu, ai có mặt, đường đi qua những nơi nào.
Ứng dụng dành cho cả Kinh Thánh; hiện có nội dung minh họa cho **Xuất Ê-díp-tô Ký** (34 sự kiện, có đường đi) và **Lê-vi Ký** (26 sự kiện về luật pháp tại núi Si-na-i, không có đường đi).

## Chạy thử

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # xuất site tĩnh ra ./build (prerender, nén br/gz)
npm run preview
npm run check      # kiểm tra kiểu TypeScript/Svelte
npm run validate   # kiểm tra nội dung (liên kết, hồi, cảnh, độ phủ câu) không cần chạy Vite
```

Khi `npm run dev`, mở `/scenes` để xem nhanh mọi cảnh vẽ phác của mọi sách (rê chuột để thấy hạt, bấm để vẽ lại).

Yêu cầu Node 22+. Văn bản và bản đồ nền đã có sẵn trong `static/`; chỉ chạy lại script khi cần:

```bash
npm run import:text            # nhập lại văn bản 1925 (cả 66 sách)
npm run import:text -- Num     # hoặc chỉ một số sách (bước nhập tự sửa lỗi chữ "ỳ" của nguồn: k" → kỳ)
npm run build:basemap          # tạo lại bản đồ nền từ Natural Earth
```

## Trang sách và cảnh vẽ phác

Bố cục như cuốn sách mở: trang trái là văn bản, trang phải là tranh minh họa của sự kiện với bản
đồ dán ở góc (bấm để đổi chỗ to/nhỏ). Sự kiện chưa có cảnh thì bản đồ chiếm cả trang.
Điện thoại: tranh hoặc bản đồ nằm trong khung ảnh rộng với viền lượn sóng nhẹ phía trên phần đọc,
chiếm khoảng 34% chiều cao màn hình. Chạm khung để đổi Tranh minh họa / Bản đồ; nút cài đặt trên bản đồ mở popup chọn tuyến đường;
thẻ sự kiện ở góc phải trên cùng, bài đọc Kinh Thánh ở bên dưới. Timeline và điều khiển phát được ẩn trên mobile. Khi điện thoại quay ngang, văn bản Kinh Thánh vẫn bên trái; thẻ sự kiện nằm trên cùng bên phải,
khung minh họa/bản đồ nằm phía dưới thẻ.

Cảnh không dùng file ảnh: mỗi cảnh trong `scenes.json` là danh sách hình có sẵn (`k`: núi, người,
đám đông, trụ lửa, tường nước…) đặt trong khung 400 × 300. Nét tự vẽ ra khi vào sự kiện, rung nhẹ
như vẽ tay; `loop` cho chuyển động lặp (flicker, sway, drift, bob, flash, pulse); `from` là độ lệch
lúc bắt đầu đoạn đường, giảm dần về 0 khi đến nơi (vd biển rẽ ra khi trụ lửa đi qua).

Nút **Phác thảo / Chi tiết** (dưới trang phải) đổi giữa tranh phác một khung và bản giải thích nhiều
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

Lưu ý SvelteKit 3: cấu hình nằm trong `vite.config.ts` và dùng `#lib/...` (khai báo trong `imports` của `package.json`) thay cho `$lib`.

## Cấu trúc

```
content/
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
  content/                schema, loader (glob + kiểm tra chéo), hàm tra cứu
  engine/journey.svelte.ts  trạng thái trung tâm: tiến độ, phát/dừng, giả thuyết
  engine/quality.svelte.ts  tự chọn mức đồ họa theo thiết bị
  scene/                  hình vẽ phác (prims), tranh SVG (Sketch), lớp hạt WebGL2 (Particles)
  components/             Stage (tranh + bản đồ), MapView, Timeline, Reader, EventCard, HypothesisSwitch
src/routes/
  +page                   thư viện sách
  [book]/                 trang khám phá một sách (prerender cho mỗi sách có nội dung)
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
