# Phản biện vòng 3 — Giám đốc sáng tạo (`agy`)

> Giữ bố cục ba cột theo chủ sản phẩm, nhưng chuyển từ **"dashboard ray + bảng xám"** thành **"ấn phẩm chú giải ba cột"**: chung nền giấy `--bg-paper`, ngăn bằng nét `1px`, không gì nổi trên chữ, không cắt cụt ở laptop.

## 1. Cấu trúc và số đo ba cột (1440, 1280, 1024)

Đầu trang cố định **`48px`** (`46px` + sợi chỉ `2px` chia 6 hồi). Bên dưới:

- **Trái (Lề Hành Trình):** Sợi chỉ dọc 6 hồi; chỉ **mở tên sự kiện của hồi đang đọc** (Hồi III: 18–22), 5 hồi kia rút gọn theo tên hồi + chấm tiến độ; chân cột mở Mục lục 34 chặng.
- **Giữa (Trang Kinh Thánh):** Tờ phụ bản ngang đầu sự kiện (tranh 4:3 + tựa/lời dẫn trên `--bg-plate`), dưới là văn bản liền mạch (`Literata 18,5px / 1,82` ở 1440; `18px / 1,80` ở 1280).
- **Phải (Lề Địa Đồ & Phụ Chú):** Hồi + `21/34`, **bản đồ xem trước**, **Ở đâu** (luôn gắn *"phỏng đoán"* cạnh tên nơi) + chọn tuyến, **Ai có mặt**, **Chi tiết** (chỉ hiện khi có dữ liệu như Lê-vi Ký, ẩn ở Xuất 21), và **Trước / Tiếp theo** ghim đáy.

| Màn hình | Trái | Giữa (khoang / chữ) | Phải (khoang / lõi) | Gập cột |
|---|---|---|---|---|
| **1440×900** | `212px` | `896px` / **`640px`** (lề `128px`) | `332px` / `284px` | Đủ 3 cột |
| **1280×800** | `184px` | `796px` / **`620px`** (lề `88px`) | `300px` / `260px` | Đủ 3 cột |
| **1024×768** | **`0px`** | `724px` / **`620px`** (lề `52px`) | `300px` / `260px` | **`<1180px` gập trái** |
| **`<960px`** | `0px` | `100%` (`≤640px`) | **`0px`** | 1 cột vòng 2 |

Gập trái trước vì sợi chỉ `2px` trên thanh `48px` đã định vị được, còn cột phải giữ bối cảnh địa lý. 61 sách chỉ có chữ ẩn cột phải, cột trái thành Mục lục chương (`200px`).

## 2. Cuộn và đổi cột phải không giật

- **Hai cột bên đứng yên (`position: sticky; top: 48px; height: calc(100vh - 48px)`), chỉ cột giữa cuộn** theo cửa sổ (`Space` luôn cuộn chữ; cột bên chỉ bật `overflow-y: auto` dự phòng dưới `680px`).
- **Chống giật:**
  1. *Hysteresis:* Đọc sự kiện tại `y = 28%` khung nhìn, trễ `±40px`, debounce `120ms`.
  2. *Khóa hình học:* Bản đồ cố định `284×162px` (1440) / `260×144px` (1280); *Ở đâu* `min-height: 96px`; *Ai có mặt* `min-height: 68px`; *Trước/Tiếp* ghim đáy (`margin-top: auto`).
  3. *Chuyển êm:* Bản đồ `easeTo` `450ms` (tắt khi `prefers-reduced-motion`); chữ mờ dần `180ms`. Trong cùng sự kiện cột phải bất động; đang mở phiếu người hay xem bản đồ thì khóa tạm (`previewLock`).

## 3. Tranh mở đầu và dải chặng đường

- **Tranh giữ ở đầu cột giữa, không đưa sang cột phải** (cột `300px` ép tranh thành thumbnail và làm tràn ở `1280×800`). Đặt dạng **tờ phụ bản ngang** (`704px` / `656px`): trái là tranh 4:3 (`312×234px` ở 1440; `268×201px` ở 1280), phải là tựa và lời dẫn. Tổng cao **`~292px` / `~252px`**, lộ ngay **12–14 dòng Xuất 14** trước khi cuộn.
- **Không lặp hộp bản đồ SVG trong cột giữa khi cột phải hiện (`≥960px`).** Chỉ in **1 dòng chuyển chặng** (`Ê-tam → Bờ đông vịnh Suez · phỏng đoán`, hoặc `Vẫn ở …`). Dải bản đồ `74px` chỉ bật lại khi cột phải gập (`<960px` và điện thoại).

## 4. Sửa bốn lỗi bản cũ

1. **Nhãn đè tranh:** Xóa nút nổi và bo `14px`. Tranh dùng khung bản khắc `2px` (`inset: 6px`), *"Xem tranh lớn ↗"* dưới mép tranh; *Bản đồ* ở cột phải + đầu trang; *Chi tiết* chỉ hiện khi có dữ liệu.
2. **Cắt "ĐOẠN KINH THÁNH":** Bỏ mục thừa này, bỏ thanh 6 gạch lặp sợi chỉ `2px` và bỏ *Tự chạy* khỏi cột phải. Tổng cao còn **`~520px`**, dư **`>230px`** ở `1280×800`.
3. **Tựa `0,94` dính dấu:** `Literata 600`, `32px/1,24` (`40px`) ở 1440 và `28px/1,24` (`35px`) ở 1280, `opsz: 72`.
4. **Chạm bản đồ mất chỗ đọc:** Tách `mapPreview` khỏi `readingAnchor` (neo câu). Chạm bản đồ chỉ mở **Tờ Hải Đồ xem trước**; đổi tuyến giữ nguyên câu; chỉ **"Đọc từ đây"** dời văn bản.

## 5. Bảo vệ & bỏ

- **Bảo vệ:** **Tờ phụ bản ngang đầu cột giữa (`--bg-plate`) + hai cột bên chung nền `--bg-paper`** — giữ hồn sách ký sự trong ba cột, lộ 12–14 dòng chữ ngay màn đầu.
- **Bỏ:** **Nút "Tự chạy" khỏi cột phải** (chuyển vào Tờ Hải Đồ) và **ray 34 chấm vô danh** (chỉ mở hồi đang đọc).
