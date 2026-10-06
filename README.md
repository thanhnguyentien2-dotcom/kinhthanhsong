# Hành Trình Kinh Thánh

Đọc Kinh Thánh cùng bản đồ và dòng thời gian: sự kiện xảy ra ở đâu, ai có mặt, đường đi qua những nơi nào.
Ứng dụng dành cho cả Kinh Thánh; **Xuất Ê-díp-tô Ký** là sách đầu tiên có nội dung minh họa.

## Chạy thử

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # xuất site tĩnh ra ./build (prerender, nén br/gz)
npm run preview
npm run check      # kiểm tra kiểu TypeScript/Svelte
```

Yêu cầu Node 22+. Văn bản và bản đồ nền đã có sẵn trong `static/`; chỉ chạy lại script khi cần:

```bash
npm run import:text            # nhập lại văn bản 1925 (cả 66 sách)
npm run import:text -- Num     # hoặc chỉ một số sách
npm run build:basemap          # tạo lại bản đồ nền từ Natural Earth
```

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
  books/Exod/
    book.json             thông tin sách, khung bản đồ, các giả thuyết tuyến đường
    events.json           sự kiện: đoạn Kinh Thánh, địa điểm theo giả thuyết, nhân vật
    routes.geojson        đoạn đường của từng sự kiện, theo giả thuyết ('*' = chung)
static/
  text/vi1925/<OSIS>.json văn bản Bản Truyền Thống 1925 (phạm vi công cộng)
  basemap/*.geojson       bản đồ nền offline (Natural Earth, phạm vi công cộng)
src/lib/
  content/                schema, loader (glob + kiểm tra chéo), hàm tra cứu
  engine/journey.svelte.ts  trạng thái trung tâm: tiến độ, phát/dừng, giả thuyết
  components/             MapView, Timeline, Reader, EventCard, HypothesisSwitch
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
