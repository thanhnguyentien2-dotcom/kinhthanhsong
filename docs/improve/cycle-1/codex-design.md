# Hành Trình Kinh Thánh — Đánh giá UI/UX vòng 1

**Góc nhìn của ban cố vấn thiết kế · Đối tượng chính là người lớn đọc và tìm hiểu Kinh Thánh**

## Nhận định chung

Ứng dụng đã có một bản sắc thị giác đáng giữ. Kiểu chữ cổ điển, tranh minh họa vẽ tay, bản đồ địa lý và cách chia hành trình theo hồi tạo cảm giác đang mở một cuốn sách được biên soạn công phu.

Tuy nhiên, trải nghiệm hiện tại dành quá nhiều diện tích cho phần giới thiệu, trong khi những việc người đọc cần làm thường xuyên nhất lại chưa đủ thuận tiện. Người dùng phải tìm cách mở sách, cuộn qua phần bìa, làm quen với nhiều điều khiển và có thể mất vị trí đang đọc khi khám phá bản đồ.

**Ưu tiên của vòng cải tiến tiếp theo là đưa người dùng đến đúng câu Kinh Thánh nhanh hơn, giữ họ ở đúng chỗ đang đọc và làm cho bản đồ trở thành lý do muốn quay lại ứng dụng.**

### Phạm vi đánh giá

- Bốn ảnh chụp bản đang chạy trong `docs/improve/cycle-1/shots/`, gồm trang chủ và trang Xuất Ê-díp-tô Ký trên máy tính 1440 × 900 và điện thoại 390 × 844.
- Thiết kế đã chốt trong `docs/redesign/DESIGN.md` và `docs/redesign/board/ROUND-3-DECISIONS.md`.
- Mã nguồn giao diện, tìm kiếm, lưu vị trí đọc và tải nội dung trong repo hiện tại.

Điểm số phản ánh giao diện trong ảnh. Những nhận xét về hành vi được đối chiếu thêm với mã nguồn. Đây là đánh giá chuyên môn, chưa phải kết quả thử nghiệm trực tiếp với người dùng. Cả bốn ảnh đều ở giao diện tiếng Anh và chế độ tối, nên vẫn cần kiểm tra riêng cách xuống dòng tiếng Việt và chế độ sáng.

---

## 1. Chấm điểm

| Tiêu chí | Điểm | Nhận xét |
|---|---:|---|
| **Thu hút** | **8/10** | Tiêu đề serif lớn, chữ nghiêng, nền tối và họa tiết hình thoi tạo cảm giác trang trọng, có cá tính. Tranh minh họa và bản đồ là hai yếu tố hấp dẫn nhất nhưng đều xuất hiện khá muộn trên trang chủ, khiến người mới chưa thấy ngay điều đặc biệt của ứng dụng. |
| **Dễ nhìn** | **7/10** | Chữ màu kem trên nền tối dễ chịu, các vùng nội dung chính có thứ bậc rõ. Tuy nhiên, khoảng trắng ở đầu sách quá lớn, chữ phụ ở hai cột bên khá nhỏ, nhiều nhãn in hoa và chữ nghiêng làm người đọc trưởng thành phải tập trung nhiều hơn để quét thông tin. |
| **Dễ sử dụng** | **5/10** | Nút bắt đầu và thẻ Đọc tiếp nổi bật, dễ nhận ra. Nhưng trang chủ chưa cho thấy ô tìm sách ngay màn đầu, hành trình bên trái gồm nhiều chấm khó nhận biết, còn điện thoại có nhiều điều khiển cạnh tranh với vùng đọc. Mã nguồn cũng cho thấy rủi ro tìm sai sách và mất vị trí đọc chính xác. |

**Điểm trung bình: 6,7/10.**

Ứng dụng đã có sức hút về hình thức. Khoảng cách lớn nhất đến một sản phẩm xuất sắc nằm ở khả năng sử dụng hằng ngày.

---

## 2. Tám vấn đề lớn nhất, xếp theo tác động

| Hạng | Vấn đề | Tác động | Ưu tiên |
|---:|---|---|---|
| 1 | Khó tìm và mở đúng sách, đúng câu Kinh Thánh | Chặn nhu cầu đọc cơ bản | P0 |
| 2 | Mất quá nhiều thời gian để nhìn thấy văn bản Kinh Thánh | Ảnh hưởng mọi lần mở sách | P0 |
| 3 | Đọc tiếp chưa trở về chính xác câu đang đọc | Làm giảm khả năng quay lại hằng ngày | P0 |
| 4 | Xem bản đồ có thể làm thay đổi vị trí đọc | Làm người dùng ngại khám phá tính năng đặc trưng | P0 |
| 5 | Thanh điều khiển điện thoại chiếm chỗ và che nội dung | Ảnh hưởng trực tiếp trải nghiệm đọc trên màn nhỏ | P1 |
| 6 | Cột hành trình khó hiểu và khó thao tác | Cản trở định hướng và chuyển sự kiện | P1 |
| 7 | Cột thông tin bên phải chưa làm nổi bật giá trị bản đồ | Giảm tính hấp dẫn và khả năng hiểu bối cảnh | P1 |
| 8 | Chế độ ban đêm, chữ phụ và nhịp thị giác chưa tối ưu | Gây mỏi mắt khi đọc lâu | P1 |

P0 là những vấn đề nên giải quyết trước khi bổ sung tính năng mới. P1 nên hoàn thành trong cùng đợt cải tiến giao diện.

### 01. Khó tìm và mở đúng sách, đúng câu Kinh Thánh

**Thấy ở đâu**

Trong `desk-home.png`, gần như toàn bộ chiều cao 900 px dành cho tiêu đề giới thiệu, mô tả và nút bắt đầu với Sáng Thế Ký. Trong `phone-home.png`, người đọc thấy thẻ Đọc tiếp và dòng Contents, nhưng chưa thấy ô tìm kiếm hay danh sách sách.

Một người mở ứng dụng với ý định đọc Giăng 3:16 sẽ chưa biết ngay phải bắt đầu từ đâu.

Mã nguồn cho thấy ba vấn đề liên quan.

- Ô tìm sách nằm trong mục lục ở phía dưới trang.
- Sách chưa có nội dung minh họa được hiển thị dưới dạng văn bản không có liên kết.
- Hàm `parseRef()` nhận một phần tên sách nhưng chỉ trả về chương và câu, sau đó tìm trong sách hiện tại.

**Vì sao ảnh hưởng lớn**

Đọc Kinh Thánh có hai nhu cầu rất khác nhau. Người dùng có thể muốn khám phá một hành trình hoặc mở ngay một đoạn đã biết. Giao diện hiện tại phục vụ nhu cầu thứ nhất tốt hơn đáng kể.

Với ứng dụng Kinh Thánh, tìm sai sách còn có thể làm giảm niềm tin vào độ chính xác của sản phẩm.

**Đề xuất sửa**

Đưa ba lối vào chính lên màn đầu của thư viện theo thứ tự sau.

1. Ô **Tìm sách, chương hoặc câu Kinh Thánh**.
2. Thẻ **Đọc tiếp** hoặc **Bắt đầu hành trình**.
3. Liên kết rõ ràng **Mục lục 66 sách**.

| Thành phần | Máy tính | Điện thoại |
|---|---|---|
| Tiêu đề chính | 64–80 px, tối đa hai dòng | 36–42 px, tối đa hai đến ba dòng |
| Ô tìm kiếm | Rộng tối đa 640 px, cao 56 px | Rộng toàn vùng nội dung, cao 50–52 px |
| Chữ nhập tìm kiếm | 18 px | 16–18 px |
| Thẻ Đọc tiếp | Cao 112–132 px, có tranh thu nhỏ | Cao 108–124 px, có tranh thu nhỏ |
| Lối vào mục lục | Nút hoặc liên kết rõ, cao ≥ 44 px | Hàng toàn chiều rộng, cao ≥ 48 px |

Ô tìm nên có ví dụ gần gũi như `Giăng 3:16`, `Dân Số`, `Thi Thiên 23`.

Về hành vi:

- Tìm không dấu, không phân biệt chữ hoa và chữ thường.
- Nhận diện tên sách đầy đủ, tên viết tắt và tên sách có số thứ tự.
- Khi người đọc nhập tên sách, ưu tiên kết quả của sách đó.
- Khi chỉ nhập `3:16` trong trang đọc, có thể ưu tiên sách đang mở.
- Với sách chỉ có văn bản, mở trình đọc theo chương và ẩn các điều khiển bản đồ, tranh.
- Giữ văn bản của cả 66 sách trong bản compact, tải theo nhu cầu nếu cần giảm dung lượng ban đầu.

**File chính cần sửa**

- `src/routes/+page.svelte:55–75,108–111,128–133` — bố cục giới thiệu, thẻ Đọc tiếp và vị trí mục lục.
- `src/lib/features/library/LibraryBrowser.svelte:48–49,82–95` — ô tìm và trạng thái liên kết của từng sách.
- `src/lib/features/search/search.ts:84–103` — phân tích tham chiếu và tìm trong sách hiện tại.
- `src/lib/content/page.server.ts:8–15` — xử lý khi thiếu gói minh họa.
- `src/routes/[book]/+page.server.ts:5–9` — danh sách trang sách được dựng trước.
- `scripts/compact-build.mjs:37–38` — loại bỏ văn bản của sách chưa có minh họa.

**Nghiệm thu:** Trên điện thoại 390 × 844, người mới tìm được `dan so` ngay màn đầu và mở được chương 1. Khi đang đọc Xuất Ê-díp-tô Ký, nhập `Giăng 3:16` phải mở đúng Giăng 3:16 trên cả bản thường và bản compact.

---

### 02. Mất quá nhiều thời gian để nhìn thấy văn bản Kinh Thánh

**Thấy ở đâu**

Trong `desk-exod.png`, từ đầu trang đến khoảng y = 540 px là khoảng trống, tiêu đề Exodus và lời giới thiệu. Phần còn lại mới bắt đầu hiển thị tranh. Chưa có dòng Kinh Thánh nào xuất hiện.

Trong `phone-exod.png`, tranh bắt đầu ở khoảng y = 513 px theo kích thước CSS của điện thoại. Đến cuối màn hình, tiêu đề hồi mới vừa xuất hiện và bị thanh đáy che một phần.

Đây là ảnh mở đầu sách. Không nên suy rộng rằng mọi sự kiện đều có khoảng trống tương tự, nhưng nó phản ánh chính xác ấn tượng đầu tiên khi người dùng bắt đầu đọc.

**Vì sao ảnh hưởng lớn**

Người dùng vừa chọn sách đã phải cuộn thêm để đến nội dung mình muốn đọc. Trên điện thoại, trải nghiệm này dễ tạo cảm giác đang xem một trang giới thiệu dài.

Phần mở đầu cũng đang cạnh tranh với tranh minh họa. Cả hai cùng muốn đóng vai trò điểm nhấn chính.

**Đề xuất sửa**

Tách rõ hai trạng thái.

- **Mở sách lần đầu:** Hiển thị bìa, giới thiệu ngắn, mục lục theo hồi và nút **Bắt đầu đọc**.
- **Mở một sự kiện, đọc tiếp hoặc đi từ tìm kiếm:** Đến trực tiếp vị trí nội dung tương ứng, bỏ qua phần bìa.

Giữ tranh lớn theo đúng quyết định vòng 3, đồng thời thu gọn khoảng cách quanh tranh.

| Thành phần | Kích thước đề xuất |
|---|---|
| Tranh trên máy tính cao từ 860 px | 560 × 420 px, tỷ lệ 4:3 |
| Tranh trên máy tính thấp hơn 860 px | 512 × 384 px, tỷ lệ 4:3 |
| Tranh trên điện thoại | Rộng theo cột chữ, tỷ lệ 4:3 |
| Khoảng cách đầu vùng sự kiện | 20–28 px trên máy tính, 16 px trên điện thoại |
| Khoảng cách từ tranh đến tựa | 16–20 px |
| Tựa sự kiện | 32–40 px trên máy tính, 26–30 px trên điện thoại |
| Lời dẫn | Tối đa hai đến ba dòng ở cỡ chữ mặc định |
| Cột văn bản | 660 px trên màn 1440 px |

Tranh cần hiện nguyên khung. Khi chuyển sang 4:3, kiểm tra lại bố cục cảnh vẽ để tránh cắt nhân vật hoặc chi tiết quan trọng.

Bỏ thông báo nổi “Scroll to follow the journey” khỏi tranh. Có thể thay bằng một dòng hướng dẫn ngắn đặt trong phần mở đầu sách và chỉ hiện lần đầu.

**File chính cần sửa**

- `src/lib/features/reader/Reader.svelte:89–107` — vị trí cuộn khi chuyển đến sự kiện và câu.
- `src/lib/features/reader/Reader.svelte:399–420` — bìa sách, tranh và nút mở tranh.
- `src/lib/features/reader/Reader.svelte:511–540,573–577` — khoảng trắng tính theo chiều cao màn hình và tỷ lệ tranh 16:10 hiện tại.
- `src/lib/features/workspace/Workspace.svelte:71–72,132–146,544` — xác định trạng thái đầu sách và hướng dẫn cuộn.

**Nghiệm thu:** Mở trực tiếp sự kiện 21 của Xuất Ê-díp-tô Ký phải thấy trọn tranh và ít nhất ba dòng từ Xuất 14:1 trước khi cuộn trên các màn 1440 × 900, 1440 × 779 và 390 × 844. Mục tiêu tốt ở 1440 × 900 là sáu dòng như bản dựng đã chốt.

---

### 03. Đọc tiếp chưa trở về chính xác câu đang đọc

**Thấy ở đâu**

Trong `phone-home.png`, thẻ Đọc tiếp hiển thị tên sự kiện “Oppressed in Egypt” và tiến trình “Event 1 of 34”. Đây là một điểm khởi đầu tốt, nhưng chưa cho biết người dùng đã đọc đến câu nào.

Mã hiện tại lưu sự kiện, tuyến đường và tốc độ phát. Cơ chế liên kết đến câu đã có một phần, nhưng vị trí đọc thường xuyên vẫn được lưu theo sự kiện.

**Vì sao ảnh hưởng lớn**

Một sự kiện có thể chứa nhiều câu hoặc nhiều đoạn. Người đọc quay lại đầu sự kiện sẽ phải tự tìm lại câu mình vừa đọc.

Với người có thói quen đọc mỗi ngày, khả năng trở lại chính xác vị trí cũ quan trọng hơn nhiều hiệu ứng hình ảnh.

**Đề xuất sửa**

Thiết kế lại nội dung thẻ Đọc tiếp theo mẫu:

> **ĐỌC TIẾP · XUẤT Ê-DÍP-TÔ KÝ**  
> Qua Biển Đỏ  
> Xuất 14:21 · Sự kiện 21/34　　　　　　　　　→

- Thêm tranh thu nhỏ 80 × 80 px hoặc 96 × 72 px.
- Hiển thị tham chiếu chương và câu bằng chữ 15–16 px.
- Giữ tiến trình theo sự kiện ở vai trò thông tin phụ.
- Cho phép chạm toàn bộ thẻ để mở lại.

Về kỹ thuật:

- Lưu mã sách, chương, câu, sự kiện, bản dịch và tuyến đang chọn.
- Xác định câu đang đọc bằng điểm dò ổn định trong vùng văn bản.
- Chỉ ghi vị trí sau khi cuộn đã ổn định khoảng 300–500 ms.
- Khi mở lại, đưa câu đã lưu vào khoảng một phần ba phía trên vùng nhìn.
- Khi đổi bản dịch hoặc tăng cỡ chữ, giữ câu đó trong vùng nhìn.
- Ưu tiên liên kết có chương và câu cụ thể khi người dùng mở từ bên ngoài.
- Dữ liệu cũ chỉ có sự kiện vẫn phải mở được bình thường.

Có thể dùng một vệt nền hổ phách rất nhẹ trong khoảng một giây để người đọc nhận ra câu vừa được khôi phục.

**File chính cần sửa**

- `src/routes/+page.svelte:20–37,60–67` — dữ liệu và nội dung thẻ Đọc tiếp.
- `src/lib/engine/persist.ts:4–7,37–56,71–90` — cấu trúc dữ liệu lưu, tham chiếu câu và khôi phục.
- `src/lib/features/workspace/Workspace.svelte:173–185,208–223` — khôi phục trạng thái, lưu vị trí và cập nhật URL.
- `src/lib/features/reader/Reader.svelte:89–107` — đưa câu mục tiêu vào vùng nhìn.

**Nghiệm thu:** Đọc đến Xuất 14:21, về thư viện, mở Đọc tiếp, đổi bản dịch, tăng hai mức cỡ chữ và tải lại trang. Trong mọi bước, Xuất 14:21 vẫn phải nằm trong vùng nhìn.

---

### 04. Xem bản đồ có thể làm thay đổi vị trí đọc

**Thấy ở đâu**

Trong `desk-exod.png`, bản đồ nhỏ và nút “Play the journey” cùng nằm trong cột phải của trang đọc. Trong `phone-exod.png`, nút “Picture, map, details” gộp nhiều chức năng vào cùng một điểm vào.

Ảnh chưa cho thấy trạng thái sau khi thao tác. Tuy nhiên, mã nguồn cho thấy lớp xem chi tiết đang sử dụng chung đối tượng `journey` với trang đọc. Hàm `openPlate()` còn gọi `journey.goto()` khi sự kiện cần xem khác sự kiện hiện tại.

**Vì sao ảnh hưởng lớn**

Bản đồ là một trong những lý do quan trọng nhất để chọn ứng dụng này. Người đọc có thể muốn xem trước nơi dân Y-sơ-ra-ên sắp đến rồi quay về đoạn đang đọc.

Nếu việc khám phá làm thay đổi vị trí đọc, người dùng sẽ dần tránh tính năng bản đồ vì sợ mất chỗ.

**Đề xuất sửa**

Triển khai Tờ hải đồ toàn màn hình đúng theo thiết kế đã chốt.

| Thành phần | Hành vi |
|---|---|
| Bản đồ nhỏ trong trang đọc | Mở Tờ hải đồ, giữ nguyên câu đang đọc |
| Chạm ghim trên bản đồ | Chỉ đổi sự kiện đang xem |
| Chọn hồi hoặc kéo thước hành trình | Chỉ đổi cảnh xem trước |
| Tự chạy | Phát hành trình trong Tờ hải đồ |
| Đổi tuyến | Cập nhật giả thuyết tuyến đường và ghi nhớ lựa chọn |
| Gấp lại | Trở về đúng câu và vị trí cuộn trước đó |
| Đọc từ đây | Chuyển sang đoạn đang xem và tạo một bước trong lịch sử trình duyệt |

Trong Tờ hải đồ, luôn ghi riêng hai trạng thái:

> **Đang đọc** · Xuất 14:21  
> **Đang xem** · Xuất 15:1 · Bên kia Biển Đỏ

Nút **Đọc từ đây** là hành động chính, cao 48–52 px. Nút **Gấp lại** phải dễ thấy và có vùng chạm tối thiểu 44 × 44 px.

Trên máy tính, bảng điều khiển đặt trong một cột đặc bên trái rộng khoảng 320–360 px. Trên điện thoại, ưu tiên bản đồ và một vùng điều khiển gọn, giữ cả hai trạng thái đọc và xem trong tầm nhìn.

**File chính cần sửa**

- `src/lib/features/workspace/Workspace.svelte:151–152` — thay đổi sự kiện khi mở lớp xem.
- `src/lib/features/workspace/Workspace.svelte:342–350` — bản đồ nhỏ và nút tự chạy.
- `src/lib/features/workspace/Workspace.svelte:456–468` — lớp xem chi tiết đang nhận chung `journey`.
- `src/lib/features/workspace/Workspace.svelte:208–223` — giới hạn việc ghi vị trí đọc khi đang xem trước.

Nên tạo trạng thái xem trước độc lập, khởi tạo từ vị trí đọc khi mở hải đồ. Chỉ đồng bộ sự kiện từ trạng thái xem sang trạng thái đọc khi người dùng chọn **Đọc từ đây**.

**Nghiệm thu:** Đang ở Xuất 14:21, mở bản đồ, tự chạy sang sự kiện 22, đổi tuyến, gấp lại và tải lại trang. Vị trí vẫn là Xuất 14:21 và tuyến mới được giữ nguyên. Nếu chọn Đọc từ đây ở sự kiện 22, nút Back phải trở về Xuất 14:21 sau một lần bấm.

---

### 05. Thanh điều khiển điện thoại chiếm chỗ và che nội dung

**Thấy ở đâu**

Trong `phone-exod.png`, có ba vùng điều khiển cùng xuất hiện.

- Thanh đầu trang với tên sách, bản dịch, tìm kiếm và thiết lập chữ.
- Nút nổi “Picture, map, details” nằm đè lên tranh.
- Thanh đáy gồm nút lùi, bản đồ, thông tin sự kiện, danh sách và nút tiến.

Thanh đáy cao khoảng 60 px CSS. Phần tiêu đề hồi ngay phía trên bị cắt khỏi vùng nhìn. Nút trên tranh cũng che một phần minh họa.

**Vì sao ảnh hưởng lớn**

Điện thoại chỉ có 844 px chiều cao trong ảnh. Mỗi vùng điều khiển cố định đều làm giảm số dòng Kinh Thánh có thể đọc.

Việc lặp lại nhiều lối vào bản đồ và sự kiện khiến giao diện trông phức tạp hơn nhu cầu sử dụng thực tế.

**Đề xuất sửa**

Thực hiện đúng khung điều khiển 48 px đã chốt.

```text
┌──────────────────────────────────────┐
│ ‹  Xuất Ê-díp-tô Ký ▾    KJV ▾  ⌕  Aa │
├━━━━━━━━━─────────────────────────────┤
│                                      │
│             Tranh minh họa           │
│                                      │
│  Xem tranh lớn                       │
│                                      │
│  Qua Biển Đỏ                         │
│  Xuất 14:1–31                        │
│                                      │
│  Văn bản Kinh Thánh…                 │
│                                      │
└──────────────────────────────────────┘
```

- Đầu trang cố định 48 px, cộng phần an toàn của thiết bị khi cần.
- Sợi chỉ tiến trình cao 2 px ngay dưới đầu trang.
- Các nút có vùng chạm tối thiểu 44 × 44 px.
- Bỏ thanh đáy cố định.
- Bỏ nút nổi trên tranh. Cho phép chạm trực tiếp vào tranh để phóng lớn, kèm nhãn ngắn bên dưới.
- Chạm tên sách để mở mục lục và danh sách sự kiện.
- Đưa bản đồ nhỏ vào dải chuyển chặng giữa hai sự kiện trên màn dưới 960 px.
- Đặt nút Trước và Tiếp theo trong dòng nội dung tại cuối sự kiện.
- Chỉ hiện Chi tiết khi có dữ liệu tương ứng.

Đặc biệt lưu ý tên tiếng Việt dài như “Xuất Ê-díp-tô Ký”. Tên sách được phép rút gọn theo quy ước bản dịch khi thiếu chiều rộng, nhưng tên đầy đủ phải xuất hiện trong mục lục.

**File chính cần sửa**

- `src/lib/features/workspace/Workspace.svelte:297–300,409–423` — sợi chỉ và thanh đáy.
- `src/lib/features/workspace/Workspace.svelte:518,605–607,663–678,700–701` — chiều cao đầu trang và thanh đáy theo kích thước màn hình.
- `src/lib/features/reader/Reader.svelte:415–420,612–613` — nút và nhãn nổi trên tranh.

**Nghiệm thu:** Trên màn 390 × 844, cuộn qua nhiều sự kiện vẫn thấy đầu trang. Không có nút hoặc thanh cố định nào che câu Kinh Thánh, chú thích hay tiêu đề. Người dùng vẫn mở được bản đồ, mục lục và tranh lớn.

---

### 06. Cột hành trình khó hiểu và khó thao tác

**Thấy ở đâu**

Trong `desk-exod.png`, cột trái rộng khoảng 168 px, chứa một đường dọc với 34 dấu chấm và sáu tên hồi.

Người dùng biết mình đang ở sự kiện đầu tiên, nhưng khó trả lời những câu hỏi cơ bản như sự kiện tiếp theo tên gì, hồi này có bao nhiêu sự kiện hoặc muốn đến đoạn vượt Biển Đỏ thì phải chọn chấm nào.

Tên hồi nhỏ, có nhiều chữ nghiêng, còn một số chấm chỉ cách nhau khoảng 20–22 px.

**Vì sao ảnh hưởng lớn**

Cột trái chiếm một vị trí cố định rất có giá trị trên máy tính. Hiện tại nó truyền đạt tiến trình tổng thể tốt hơn khả năng điều hướng.

Đặc biệt với người lớn tuổi hoặc người sử dụng chuột có độ chính xác hạn chế, các điểm nhỏ thiếu nhãn làm tăng thời gian dò tìm và nguy cơ chọn sai.

**Đề xuất sửa**

Giữ hình ảnh sợi chỉ hành trình, chuyển các sự kiện thành hàng có tên rõ ràng như quyết định vòng 3.

Ví dụ:

```text
HÀNH TRÌNH                         1/34

Ⅰ   Môi-se được kêu gọi             ▾

    ●  Dân Y-sơ-ra-ên bị áp bức
       Xuất 1:1–22

    ○  Môi-se ra đời
       Xuất 2:1–10

    ○  Môi-se trốn sang Ma-đi-an
       Xuất 2:11–25

Ⅱ   Các tai vạ                       ›
Ⅲ   Ra khỏi Ai Cập                   ›
Ⅳ   Trong đồng vắng                  ›
Ⅴ   Núi Si-na-i                      ›
Ⅵ   Đền tạm                          ›
```

Quy tắc trình bày:

- Cột trái rộng 232 px ở màn 1440 px, 200 px ở màn 1280 px.
- Chỉ mở rộng hồi đang đọc theo mặc định.
- Hàng sự kiện cao tối thiểu 44 px, nên dùng 52–60 px khi có hai dòng.
- Tên sự kiện 15–16 px, kiểu đứng, độ đậm 500–600.
- Tham chiếu câu 13–14 px, màu phụ có độ tương phản rõ.
- Sự kiện hiện tại có nền hổ phách nhẹ, dấu tròn đặc và chữ đậm.
- Hồi đã hoàn thành có dấu ✓. Hồi sắp tới ghi số sự kiện.
- Khi cuộn, tự đưa hàng hiện tại vào vùng nhìn của cột trái nếu cần.
- Dưới khoảng 1180 px, gập cột trái vào mục lục.
- Với sách chỉ có văn bản, thay hành trình bằng danh sách chương.

Cột trái và cột phải đứng yên dưới đầu trang. Chỉ cuộn độc lập khi chính cột đó bị tràn.

**File chính cần sửa**

- `src/lib/features/journey/Thread.svelte:89–121` — cấu trúc nhóm hồi và sự kiện.
- `src/lib/features/journey/Thread.svelte:140–163,180` — cách tính khoảng cách chấm, kích thước dấu và chiều rộng 168 px.
- `src/lib/features/workspace/Workspace.svelte:297–300,538,659–673` — bố cục cột và quy tắc gập theo chiều rộng màn hình.

**Nghiệm thu:** Một người chưa từng dùng ứng dụng có thể tìm và mở sự kiện vượt Biển Đỏ bằng cách đọc tên sự kiện, không cần rê chuột lần lượt qua các chấm.

---

### 07. Cột thông tin bên phải chưa làm nổi bật giá trị bản đồ

**Thấy ở đâu**

Trong `desk-exod.png`, cột phải hiển thị đồng thời tên hồi, số sự kiện, thanh tiến trình sáu đoạn, bản đồ, nút tự chạy, địa điểm, lựa chọn tuyến, nhân vật, tham chiếu và sự kiện kế tiếp.

Bản đồ nằm ở vị trí tốt nhưng tương đối nhỏ. Đường đi mảnh, một số điểm gần nhau, còn lựa chọn tuyến nằm trong ô thả xuống “Southern route”.

Người đọc có thể nhìn thấy tên tuyến hiện tại nhưng chưa dễ nhận ra rằng tuyến đường có những cách lý giải khác nhau.

**Vì sao ảnh hưởng lớn**

Bản đồ cần giúp người đọc trả lời nhanh ba câu hỏi: đang ở đâu, vừa đi từ đâu đến và địa điểm đó chắc chắn đến mức nào.

Khi có quá nhiều khối thông tin ngang hàng, bản đồ chưa trở thành điểm tựa để hiểu câu chuyện. Việc giấu các tuyến còn lại trong danh sách thả xuống cũng làm giảm giá trị khám phá.

**Đề xuất sửa**

Giữ cột phải rộng 320 px ở màn 1440 px và 288 px ở màn 1280 px. Tổ chức lại theo thứ tự sau.

1. **Hồi và vị trí hiện tại** — một dòng ngắn, ví dụ “Hồi III · 21/34”.
2. **Bản đồ nhỏ tĩnh** — rộng khoảng 280 px, cao 190–210 px trên màn 1440 px.
3. **Địa điểm** — tên 22–24 px, kèm mức chắc chắn 14–15 px.
4. **Tuyến đường** — hai nút liền nhau, cao ít nhất 44 px.
5. **Nhân vật** — tên có thể chọn để xem phiếu ngay trong cột phải.
6. **Trước và Tiếp theo** — ghim ở đáy cột.

Bỏ thanh sáu gạch, chuyển Tự chạy vào Tờ hải đồ và đưa tham chiếu đoạn Kinh Thánh về cạnh tựa sự kiện trong cột giữa.

Đối với bản đồ:

- Điểm hiện tại dùng màu hổ phách sáng với vòng ngoài để phân biệt với các điểm khác.
- Đường vừa đi đậm hơn đường sắp đến.
- Tuyến phỏng đoán dùng nét đứt và ghi rõ **Phỏng đoán** cạnh nơi đến.
- Chọn tuyến bằng hai nút đặt cạnh nhau để người đọc thấy ngay các lựa chọn.
- Khi chuyển giữa hai sự kiện cùng địa điểm, giữ nguyên khung bản đồ.
- Cập nhật cột phải theo điểm dò ở 34% chiều cao vùng đọc, tối đa 320 px, có độ trễ khoảng 120 ms.
- Khi cột phải đang hiện, giữa hai sự kiện chỉ cần một dòng chuyển địa điểm như “Vẫn ở Gô-sen” hoặc “Gô-sen → Su-cốt · Phỏng đoán”.

Trên màn dưới 960 px, gập cột phải và đưa dải bản đồ chuyển chặng trở lại dòng đọc.

**File chính cần sửa**

- `src/lib/features/workspace/Workspace.svelte:330–350` — thanh tiến trình phụ, bản đồ và nút tự chạy.
- `src/lib/features/workspace/Workspace.svelte:352–380` — địa điểm, lựa chọn tuyến, nhân vật và tham chiếu.
- `src/lib/features/workspace/Workspace.svelte:553–569,592–596,659` — bố cục cột phải, bản đồ và điều hướng đáy.

**Nghiệm thu:** Người đọc nhận ra ngay nơi đang đứng, có thể so sánh hai tuyến bằng một lần chạm và hiểu được địa điểm nào là phỏng đoán. Bản đồ không nhảy hoặc đổi khung liên tục khi cuộn qua các sự kiện cùng nơi.

---

### 08. Chế độ ban đêm, chữ phụ và nhịp thị giác chưa tối ưu

**Thấy ở đâu**

Cả bốn ảnh đều sử dụng nền xanh đen, chữ kem, cam san hô và vàng hổ phách. Bảng màu hiện tại có nét riêng, nhưng khác với hướng “đèn dầu” đã chốt.

Trong `desk-exod.png`, chữ phụ ở cột trái và các nhãn ở cột phải tương đối nhỏ. Trong `phone-home.png`, tiêu đề lớn, lời mô tả nghiêng và khoảng trắng rộng tạo cảm giác đẹp khi nhìn toàn trang nhưng chưa thật thuận tiện cho việc đọc lướt.

Ngoài ra, các đường kẻ dọc chạy xuyên vùng đọc và ánh sáng quanh nút chính tạo thêm nhiều lớp thị giác.

**Vì sao ảnh hưởng lớn**

Người trưởng thành đọc Kinh Thánh có thể dành 15–30 phút hoặc lâu hơn cho một lần đọc. Chữ phụ nhỏ, độ tương phản thấp và quá nhiều kiểu nhấn sẽ trở nên đáng chú ý hơn theo thời gian.

Ảnh hiện tại chưa hiển thị phần thân văn bản Kinh Thánh, nên chưa đủ cơ sở để kết luận về độ dễ đọc của toàn bộ phần thân bài.

**Đề xuất sửa**

#### Bảng màu ban đêm “đèn dầu”

Chuyển nền chính về nâu ấm đã chốt. Các màu còn lại dưới đây là đề xuất triển khai để kiểm tra trên thiết bị thật.

| Vai trò | Màu đề xuất |
|---|---|
| Nền chính | `#1A1714` |
| Nền đầu trang | `#211D19` |
| Nền cột phụ | `#25201B` |
| Nền vùng tương tác nổi bật | `#332A21` |
| Chữ chính | `#F0E8D9` |
| Chữ phụ | `#C9BDAA` |
| Chữ thông tin ít quan trọng | `#B3A58F` |
| Hổ phách chủ đạo | `#E7AE60` |
| Cam đất nhấn | `#ED9674` |
| Đường phân cách trang trí | `#493C30` |

Giữ xanh biển và xanh địa hình trong bản đồ, tranh minh họa. Sự khác biệt giữa giấy nâu ấm và các vùng địa lý xanh sẽ làm bản đồ nổi bật tự nhiên.

#### Thang chữ đề xuất

| Loại chữ | Máy tính | Điện thoại |
|---|---:|---:|
| Văn bản Kinh Thánh mặc định | 21–22 px | 19–20 px |
| Chiều cao dòng văn bản | 1,65–1,75 | 1,65–1,75 |
| Tựa sự kiện | 32–40 px | 26–30 px |
| Tên địa điểm | 22–24 px | 20–22 px |
| Điều hướng chính | 15–16 px | 15–16 px |
| Tham chiếu và thông tin phụ | 14–15 px | 14 px |
| Nhãn in hoa trang trí | 12–13 px | 12–13 px |

Các điều chỉnh kèm theo:

- Giữ chữ nghiêng cho câu dẫn, chú thích và một phần tiêu đề.
- Dùng chữ đứng cho tên hồi, tên sự kiện, điều hướng và thông tin cần quét nhanh.
- Giảm khoảng cách giữa các ký tự in hoa, đặc biệt khi hiển thị tiếng Việt có dấu.
- Làm mờ hoặc loại bỏ đường kẻ dọc sau văn bản Kinh Thánh.
- Giảm quầng sáng dưới thẻ hành động chính.
- Kiểm tra độ tương phản bằng công cụ đo trên màu thực tế sau khi pha và hiển thị. Đặt mục tiêu tối thiểu 4,5:1 cho chữ nhỏ, 3:1 cho chữ lớn và các thành phần điều khiển cần nhận biết.
- Kiểm tra riêng các chuỗi nhiều dấu như “Đức Chúa Trời”, “Xuất Ê-díp-tô Ký”, “Sự sống đời đời” ở mọi mức cỡ chữ.

**File chính cần sửa**

- `src/app.css:81–114,117–149` — hai nhóm biến màu tối theo hệ thống và lựa chọn thủ công.
- `src/routes/+page.svelte:128–133` — kích thước, chiều cao dòng và cách trình bày tiêu đề trang chủ.
- `src/lib/features/reader/Reader.svelte:491,511–540` — khoảng cách và kiểu chữ phần mở đầu.
- `src/lib/features/workspace/Workspace.svelte:518,553–565,592–607` — chữ điều khiển, khoảng cách cột và bề mặt giao diện.

**Nghiệm thu:** Hai cách bật chế độ tối phải tạo cùng một bảng màu. Người dùng vẫn đọc rõ nhãn phụ, tên hồi, tham chiếu và các trạng thái được chọn khi giảm độ sáng màn hình. Không có dấu tiếng Việt bị cắt khi tăng cỡ chữ.

---

## 3. Ba điểm nhấn làm ứng dụng đáng nhớ hơn

Ba đề xuất dưới đây dựa trên chính ý tưởng sách ký sự và tờ hải đồ gấp đã được ban cố vấn thống nhất.

### Điểm nhấn 1 — Tấm hải đồ ngay tại thư viện

**Ý tưởng**

Ngay sau ô tìm và thẻ Đọc tiếp, đặt một tấm hải đồ minh họa năm hành trình hiện có.

Thay vì phải mở sách mới thấy giá trị địa lý của ứng dụng, người dùng có thể nhìn thấy thế giới Kinh Thánh ngay từ lần đầu truy cập.

**Cách thể hiện**

- Bản đồ ngang rộng khoảng 960–1100 px trên máy tính.
- Trên điện thoại, dùng khung cao khoảng 200–240 px, ưu tiên vùng địa lý có nội dung.
- Đường hành trình vẽ như nét mực trên giấy.
- Mỗi hành trình có ký hiệu và tên riêng.
- Khi chọn một hành trình, làm nổi tuyến tương ứng và hiển thị thẻ giới thiệu sách.
- Đánh dấu vị trí đang đọc bằng một chấm hổ phách nhỏ.
- Dùng SVG tĩnh cho bản xem tại thư viện để màn đầu hiển thị nhanh.

Phía dưới hải đồ là năm thẻ sách minh họa xếp hơi lệch như những tờ tranh được đặt trên bàn.

**Giá trị**

Chỉ cần nhìn qua, người mới hiểu rằng đây là ứng dụng đọc Kinh Thánh có thể giúp họ hình dung địa lý và hành trình của các nhân vật.

Điểm nhấn này cũng thực hiện đúng định hướng thư viện trong `docs/redesign/DESIGN.md:20`.

### Điểm nhấn 2 — Dấu chuyển chặng kể chuyện

**Ý tưởng**

Mỗi lần câu chuyện chuyển địa điểm, tạo một khoảnh khắc chuyển chặng nhỏ, giống cách một cuốn ký sự ghi lại nơi đoàn người vừa rời đi và nơi họ đang đến.

Ví dụ:

> **Gô-sen → Su-cốt**  
> *Tuyến đường phỏng đoán*

Hoặc:

> **Vẫn ở núi Si-na-i**

**Cách thể hiện**

- Trên máy tính, chỉ dùng một dòng chữ và ký hiệu nhỏ trong cột đọc. Bản đồ bên phải cập nhật tương ứng.
- Trên điện thoại, thêm một dải bản đồ SVG cao khoảng 88–112 px khi thực sự đổi địa điểm.
- Đường đi mới có thể được vẽ ra trong 350–500 ms ở lần xuất hiện đầu tiên.
- Nếu vẫn ở cùng địa điểm, giữ nguyên bản đồ và tránh lặp lại thông tin.
- Tắt chuyển động khi người dùng bật chế độ giảm chuyển động.
- Chạm dải chuyển chặng để mở Tờ hải đồ xem trước.

**Giá trị**

Người đọc dần hình thành hình dung về không gian của câu chuyện một cách tự nhiên ngay trong lúc đọc. Đây là cơ hội để biến bản đồ thành một phần hữu ích của trải nghiệm đọc.

Đề xuất phù hợp với `docs/redesign/DESIGN.md:17` và `docs/redesign/board/ROUND-3-DECISIONS.md:10–13`.

### Điểm nhấn 3 — Dấu sách cá nhân dưới ánh đèn dầu

**Ý tưởng**

Khi người dùng quay lại ứng dụng vào buổi tối, thẻ Đọc tiếp xuất hiện như một trang sách có đánh dấu sẵn, với tranh của sự kiện gần nhất và một dải ruy-băng nhỏ màu hổ phách.

**Cách thể hiện**

- Thẻ có tranh thu nhỏ của đúng sự kiện đang đọc.
- Một dải ruy-băng rộng 12–16 px ở mép thẻ.
- Hiển thị tên sách, tên sự kiện và câu đã dừng.
- Dùng ánh sáng ấm rất nhẹ phía sau tranh ở chế độ ban đêm.
- Khi mở lại, câu đã lưu được nhấn nền nhẹ rồi trở về trạng thái bình thường.
- Bên dưới có thể ghi một câu ngắn như “Đọc tiếp từ Xuất 14:21”.

Không cần dùng chuỗi ngày đăng nhập, huy hiệu hay thông báo thúc giục hoàn thành chỉ tiêu.

**Giá trị**

Tạo cảm giác thân thuộc và riêng tư. Mỗi lần quay lại, người dùng thấy cuốn sách của mình vẫn đang mở ở đúng trang đã đọc hôm trước.

Điểm nhấn này kết hợp hai quyết định đã có về thẻ Đọc tiếp và chế độ đèn dầu trong `docs/redesign/DESIGN.md:20–22`.

---

## 4. Những gì đang làm tốt, phải giữ

| Điểm mạnh | Vì sao nên giữ | Điều cần bảo vệ khi cải tiến |
|---|---|---|
| **Bản sắc sách cổ điển** | Tạo cảm giác trang trọng và phù hợp với nội dung Kinh Thánh. | Giữ serif chủ đạo, chữ nghiêng có chọn lọc và chất liệu giấy. |
| **Tranh minh họa vẽ tay** | Có tính nhận diện, gần gũi và giúp kể chuyện. | Giữ nét vẽ, bố cục nguyên khung và bảng màu tiết chế. |
| **Bố cục ba cột trên máy tính** | Cho phép đọc, định hướng và hiểu địa lý cùng lúc. | Giữ văn bản ở giữa, hai cột bên ổn định theo quyết định vòng 3. |
| **Bản đồ gắn với từng sự kiện** | Là giá trị khác biệt nổi bật của sản phẩm. | Giữ bản đồ đồng bộ với câu chuyện và hỗ trợ khám phá độc lập. |
| **Thông tin mức chắc chắn của địa điểm** | Thể hiện sự cẩn trọng khi trình bày địa lý Kinh Thánh. | Luôn phân biệt địa điểm xác định, vùng rộng và tuyến phỏng đoán bằng chữ. |
| **Thẻ hành động chính màu kem** | Là điểm nhìn mạnh và dễ nhận biết trên nền tối. | Giữ một hành động chính nổi bật, giảm quầng sáng và thêm tranh. |
| **Hành trình chia theo hồi** | Giúp người mới tiếp cận một sách dài theo những phần dễ hiểu. | Giữ cấu trúc hồi, bổ sung tên sự kiện và tham chiếu. |
| **Khả năng chọn bản dịch và chỉnh chữ** | Tôn trọng nhu cầu đọc khác nhau của người trưởng thành. | Giữ hai chức năng dễ tiếp cận trên đầu trang và bảo toàn câu đang đọc. |
| **Ký hiệu ngọn lửa, hình thoi và sợi chỉ** | Tạo ngôn ngữ hình ảnh nhất quán, dễ nhận diện. | Dùng làm điểm nhấn nhỏ, tránh lặp lại quá nhiều tiến trình và họa tiết. |
| **Khả năng đọc ngoại tuyến** | Có giá trị thực tế khi đi đường, ở nhà thờ hoặc nơi mạng yếu. | Giữ thông báo trạng thái ngắn, tự ẩn và không che văn bản. |

---

## 5. Thứ tự triển khai đề xuất

### Đợt 1 — Bảo đảm đọc được và đọc đúng

Giải quyết các vấn đề P0 trước.

- Đưa tìm kiếm và mục lục 66 sách lên màn đầu.
- Sửa tìm kiếm theo tên sách, chương và câu.
- Cho phép mở sách chỉ có văn bản.
- Tách bìa sách khỏi điểm vào sự kiện.
- Lưu và khôi phục vị trí theo câu.
- Tách trạng thái xem bản đồ khỏi trạng thái đọc.

### Đợt 2 — Hoàn thiện khung đọc

- Đầu trang 48 px, sợi chỉ 2 px.
- Bỏ thanh đáy và nút nổi trên điện thoại.
- Hoàn thiện cột hành trình có tên sự kiện.
- Hoàn thiện cột bản đồ, chọn tuyến và nhân vật.
- Áp dụng kích thước tranh 4:3 đã chốt.
- Kiểm tra các điểm gập ở 1180 px và 960 px.

### Đợt 3 — Hoàn thiện bản sắc và cảm xúc

- Áp dụng bảng màu đèn dầu.
- Tinh chỉnh chữ tiếng Việt và nhịp khoảng trắng.
- Bổ sung hải đồ thư viện.
- Hoàn thiện dấu chuyển chặng.
- Cá nhân hóa thẻ Đọc tiếp.

---

## 6. Tiêu chí nghiệm thu toàn vòng

| Tình huống | Điều kiện đạt |
|---|---|
| Người mới mở ứng dụng trên điện thoại | Nhìn thấy ô tìm, hành động bắt đầu và lối vào 66 sách ngay màn đầu. |
| Tìm sách không dấu | Nhập `dan so` mở được Dân Số Ký chương 1. |
| Tìm câu thuộc sách khác | Đang đọc Xuất, nhập `Giăng 3:16` mở đúng Giăng 3:16. |
| Đọc sách chỉ có văn bản | Mở được chương, không có nút bản đồ hoặc tranh vô nghĩa. |
| Mở sự kiện trên máy tính | Thấy trọn tranh và ít nhất ba dòng Kinh Thánh trước khi cuộn. |
| Đọc trên điện thoại | Đầu trang vẫn hiện, không có điều khiển cố định che chữ. |
| Đọc tiếp | Mở lại đúng câu đã dừng, kể cả sau khi tải lại trang. |
| Đổi bản dịch và cỡ chữ | Câu đang đọc vẫn ở trong vùng nhìn. |
| Khám phá hải đồ | Xem trước, tự chạy và đổi tuyến không làm mất chỗ đọc. |
| Chọn Đọc từ đây | Đến đúng đoạn mới, Back một lần trở về vị trí cũ. |
| Xem tuyến đường | Các tuyến phỏng đoán được ghi rõ bằng chữ. |
| Đọc ban đêm | Nền nâu ấm, chữ phụ đủ rõ, không có vùng sáng gây chói kéo dài. |
| Giao diện tiếng Việt | Không cắt dấu, không tràn tên sách, không vỡ bố cục khi tăng cỡ chữ. |

Nên chụp lại cùng bốn khung hình sau khi cải tiến, bổ sung ảnh giữa sự kiện 21, ảnh Tờ hải đồ và ảnh thư viện tiếng Việt ở cả chế độ sáng lẫn tối. Việc so sánh cùng kích thước và cùng vị trí đọc sẽ giúp ban cố vấn đánh giá tiến bộ chính xác hơn.

---

## Kết luận của ban cố vấn

**Hành Trình Kinh Thánh đã có một nền tảng thẩm mỹ tốt và một ý tưởng sản phẩm đủ sức tạo khác biệt.** Thiết kế ba cột, tranh minh họa lớn, Tờ hải đồ xem trước và chế độ đèn dầu là hướng đi nên tiếp tục.

Điều quan trọng nhất lúc này là làm cho ba trải nghiệm trở nên thật tự nhiên:

- **Mở ứng dụng là tìm được đoạn muốn đọc.**
- **Bắt đầu đọc là nhìn thấy ngay Lời Kinh Thánh.**
- **Khám phá cả hành trình rồi vẫn trở về đúng câu đã dừng.**

Khi ba điều này được thực hiện tốt, vẻ đẹp của tranh, bản đồ và chất liệu sách sẽ có cơ hội phát huy đầy đủ giá trị của chúng.