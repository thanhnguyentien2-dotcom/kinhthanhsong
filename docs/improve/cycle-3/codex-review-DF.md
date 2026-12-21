# Review UX vòng 2 — Lát D và F

**Kết luận: CẦN SỬA.**

Hai lát đã cải thiện rõ rệt trải nghiệm đọc. Cột mục lục theo hồi dễ hiểu hơn dãy chấm cũ, bản đồ có bản sắc riêng, chế độ tối đẹp và dễ chịu. Tuy nhiên, cơ chế quay lại đúng câu chưa đủ tin cậy, bàn phím có thể vô tình thay đổi chỗ đọc và một số thành phần trên hải đồ đang truyền đạt trạng thái mâu thuẫn.

Đánh giá dựa trên `git diff 7838472..HEAD -- src`, mã nguồn liên quan, hai tài liệu tiêu chí và bốn ảnh đính kèm. Đây là review tĩnh, chưa chạy kiểm thử trình duyệt. Các lỗi phụ thuộc thời điểm thực thi được ghi rõ là rủi ro cần tái hiện.

## 1. Chấm điểm

| Tiêu chí | D — Tờ hải đồ | F — Trang đọc | Tổng thể |
|---|---:|---:|---:|
| Thu hút | 8,5/10 | 8/10 | **8/10** |
| Dễ nhìn | 7/10 | 8/10 | **7,5/10** |
| Dễ dùng | 6/10 | 7/10 | **6,5/10** |

**Điểm tốt đáng giữ**

- Bản đồ địa hình màu giấy, khung viền kép và chữ địa danh tạo bản sắc sách ký sự.
- Hai trạng thái Đang đọc và Đang xem đã được tách ở cấp `Journey`.
- Cột trái F giúp người mới tìm ngay sự kiện “Vượt Biển Đỏ”, không cần dò từng chấm.
- Cột phải có thứ bậc thông tin khá tốt. Địa danh, mức chắc chắn và lựa chọn tuyến dễ nhận biết.
- Chế độ tối giữ được sắc nâu ấm và độ nổi của chữ Kinh Thánh.

## 2. Lỗi theo mức độ nghiêm trọng

Các đường dẫn dưới đây tính từ `src/lib/`.

### 🔴 P0 — Chặn nghiệm thu

#### 1. Back không bảo đảm trở về đúng câu sau khi tải lại hoặc duyệt lịch sử nhiều lần

**D · `features/workspace/Workspace.svelte:180–209`, `features/workspace/BookView.svelte:17–18`, `engine/persist.ts:79–87`**

`backStack` chỉ tồn tại trong bộ nhớ của component. Địa chỉ cũ được ghi bằng `persist.toUrl(bundle, s, null)`, trong khi `toUrl()` chỉ ghi câu khi có `pin`. Hai thao tác điều hướng cũng truyền `state: {}`.

Hệ quả:

- Đọc Xuất 14:21 → chọn sự kiện 22 → Đọc từ đây → F5 → Back có thể về đầu sự kiện 21, mất câu 14:21.
- Back → Forward → Back làm mất neo đã bị lấy ra khỏi `backStack`.
- Hai mục lịch sử thuộc cùng sự kiện nhưng khác câu bị bỏ qua bởi `if (i === journey.index) return`.
- `popstate` chỉ đọc đường dẫn, bỏ qua `?v=` và `?h=`.

**Cách sửa:** Lưu neo câu vào từng mục `history.state` bằng API điều hướng của framework. Khi nhận `popstate`, khôi phục theo mục lịch sử thực tế, kể cả khi ID sự kiện không đổi. Dùng tham số URL làm phương án dự phòng và quy định rõ tuyến nào được giữ khi Back.

Đây là vấn đề trực tiếp với phép thử số 4 trong `DESIGN.md`.

#### 2. Đọc từ đây tạo mục lịch sử sau 300 ms, có thể khiến Back đi sai trang

**D · `features/workspace/Workspace.svelte:183–194, 269–283`**

`readFromChart()` chỉ bật `pushNext`. Việc tạo mục lịch sử mới nằm trong bộ hẹn giờ 300 ms, có thể bị hủy và đặt lại mỗi khi trạng thái thay đổi.

Nếu người dùng bấm Back ngay sau khi chọn Đọc từ đây, mục lịch sử mới có thể chưa tồn tại. Nếu tiếp tục chuyển sự kiện trước khi hết thời gian chờ, địa chỉ được push có thể thuộc sự kiện khác.

**Cách sửa:** Chốt mục cũ và tạo mục mới ngay trong thao tác Đọc từ đây, theo đúng thứ tự hoàn thành điều hướng. Chỉ trì hoãn việc lưu tiến trình cuộn thông thường. Hủy các lần ghi URL đang chờ khi nhận `popstate`.

#### 3. Phím mũi tên trên nút chọn tuyến làm chuyển sự kiện đọc

**F · `features/workspace/Workspace.svelte:302–320, 415–423`**

Hai nút tuyến khai báo `role="radio"` trong `radiogroup`, nhưng chưa xử lý phím mũi tên theo hành vi của nhóm radio.

Khi focus ở “Tuyến phía nam”, bấm `→` để chọn “Tuyến Ả Rập” sẽ chạy `journey.next()` ở cấp cửa sổ. `Home` và `End` cũng có thể đưa người đọc tới đầu hoặc cuối sách.

Đây là lỗi làm mất chỗ đọc ngay trong một thao tác điều chỉnh địa lý.

**Cách sửa:** Dùng radio HTML thực hoặc component `Segmented` hỗ trợ đầy đủ bàn phím. Loại `[role="radio"]`, `[role="radiogroup"]` và các điều khiển tương tác tương ứng khỏi phím tắt toàn trang.

### 🟠 P1 — Lỗi trải nghiệm lớn

#### 4. Chú giải Đang đọc và Đang xem mâu thuẫn với ký hiệu trên bản đồ

**D · `features/stage/ChartSheet.svelte:122–123, 223–225, 278–280`; `features/stage/MapView.svelte:142–149, 400–405`**

Ảnh D desktop thể hiện rất rõ sự đảo nghĩa này.

| Trạng thái | Đầu trang và thước hồi | Trên bản đồ |
|---|---|---|
| Đang đọc | Chấm cam đặc | Vòng cam rỗng |
| Đang xem | Vòng xanh | Chấm cam đặc |

Người dùng đang đọc ở bờ biển Ma-đi-an nhưng nhìn ký hiệu cam đặc tại Ê-lim sẽ dễ hiểu nhầm mình đã chuyển chỗ đọc.

Ảnh điện thoại còn cho thấy trường hợp sự kiện 21 và 22 cùng địa điểm chỉ có một ký hiệu.

**Cách sửa:** Thống nhất chấm cam đặc cho Đang đọc, vòng xanh cho Đang xem trên cả ba nơi. Khi trùng địa điểm, dùng chấm cam nằm trong vòng xanh.

#### 5. Ghim bản đồ chưa thực sự là vùng bấm

**D · `features/stage/MapView.svelte:142–149, 280–298, 337–345`; `features/stage/ChartSheet.svelte:80–86`**

Logic chuyển qua các sự kiện cùng địa điểm đã có. Tuy nhiên, sự kiện click chỉ được gắn lên phần tử **tên địa danh**. Các chấm tròn MapLibre được vẽ bằng layer riêng.

Người dùng chạm chính giữa ghim Suez có thể không nhận được phản hồi. Một số tên địa danh còn bị ẩn khi va chạm, khiến cách tương tác này khó khám phá hơn.

**Cách sửa:**

- Bắt thao tác chọn trên layer ghim hoặc tạo marker có vùng bấm tối thiểu 44 × 44 px.
- Khi cùng địa điểm có nhiều sự kiện, hiển thị danh sách lựa chọn ngắn, ví dụ “21 · Vượt Biển Đỏ” và “22 · Bài ca của Môi-se”.
- Giữ thao tác xem trước độc lập với vị trí đọc.

#### 6. Danh sách trên điện thoại có nguy cơ co về gần 0 px

**D · `features/stage/ChartSheet.svelte:227–229, 246–250, 266–267, 298–309`**

Trên điện thoại, `.panel` bị giới hạn `54dvh`. Thẻ sự kiện, bộ chọn tuyến và thanh công cụ đều dùng `flex: none`. Danh sách là phần duy nhất được phép co.

Với màn hình thấp, chữ lớn hoặc tiêu đề dài, phần còn lại cho danh sách có thể không đủ một hàng. Khi xoay ngang, nguy cơ tràn cả nút điều khiển cao hơn.

Ảnh D điện thoại đang đóng danh sách nên chưa chứng minh được trạng thái mở hoạt động tốt.

**Cách sửa:** Khi mở Danh sách, chuyển bảng dưới thành một ngăn có chiều cao lớn hơn, thu gọn tranh và phần diễn giải. Bảo đảm nhìn thấy ít nhất ba hàng sự kiện, giữ nút đóng luôn trong vùng chạm.

#### 7. Neo câu có thể thuộc sự kiện cũ khi ghi lịch sử

**D · `features/workspace/Workspace.svelte:174–190, 265–266`; `features/reader/Reader.svelte:153–183, 306–325`**

Reader cập nhật sự kiện sau khoảng 120 ms và lấy mẫu neo câu sau 150 ms. Khi vị trí dò nằm trên tranh hoặc tiêu đề, việc lấy mẫu có thể không trả về câu mới.

`readingLabel` có kiểm tra câu thuộc sự kiện hiện tại, nhưng `snapshot()` và `backStack.push()` lại lưu trực tiếp `anchor` mà không kiểm tra tương tự.

Khi Back, `reader.revealVerse()` có thể đưa người dùng đến một sự kiện khác với sự kiện trong URL.

**Cách sửa:** Dùng chung một hàm kiểm tra tính hợp lệ của cặp sự kiện–câu trước mọi thao tác lưu. Nếu chưa xác định được neo mới, lưu câu đầu của sự kiện hoặc trạng thái đang xem phần mở đầu.

#### 8. Toast cập nhật che nút Tiếp theo của cột phải

**F · `app/PwaStatus.svelte:36, 84–86`; `features/workspace/Workspace.svelte:620`**

Cả ảnh F sáng và tối đều cho thấy thông báo “Có phiên bản mới của ứng dụng” che phần điều hướng dưới cùng bên phải.

Đây là lỗi có thể xác nhận trực tiếp từ ảnh. Toast còn tràn sang vùng cột đọc.

**Cách sửa:** Đưa thông báo cập nhật vào khu vực cài đặt hoặc dành chỗ trong luồng bố cục. Nếu vẫn dùng toast, phải chừa vùng điều hướng bên phải và không phủ lên nội dung đọc.

### 🟡 P2 — Cần hoàn thiện

#### 9. Nút Gấp hải đồ mất tên truy cập trên điện thoại

**D · `features/stage/ChartSheet.svelte:116–118, 293`; `ui/Icon.svelte:55`**

CSS ẩn `.fold span` trên điện thoại. SVG bên trong có `aria-hidden="true"` và nút không có `aria-label`. Trình đọc màn hình có thể chỉ thông báo một nút không tên.

**Cách sửa:** Gắn `aria-label={t('chartFold')}` trực tiếp vào nút. Giữ kích thước vùng bấm tối thiểu 44 × 44 px.

#### 10. Danh sách có quá nhiều điểm Tab và thiếu phản hồi khi đổi cảnh

**D · `features/stage/ChartSheet.svelte:99–108, 129–145, 159–192`**

Cả 34 hàng sự kiện đều là nút Tab được. Người dùng bàn phím phải đi qua hàng chục điểm dừng trước khi tới các điều khiển tiếp theo.

Ngoài ra:

- Phần Đang xem thay đổi nhưng thiếu vùng thông báo `aria-live`.
- Nút Danh sách dùng `aria-pressed`, chưa mô tả trạng thái mở rộng bằng `aria-expanded` và `aria-controls`.
- Chọn một hàng trên điện thoại làm ẩn chính phần tử đang giữ focus.

**Cách sửa:** Dùng cơ chế một điểm Tab như `ActToc`, di chuyển bằng mũi tên. Sau khi đóng danh sách, trả focus về nút mở. Thông báo tên sự kiện khi người dùng chủ động đổi cảnh, hạn chế thông báo liên tục lúc tự chạy.

#### 11. Tiêu đề hồi biểu thị hành vi bung/gập nhưng lại chuyển chỗ đọc

**F · `features/outline/ActToc.svelte:52–65`**

Nút tiêu đề hồi có `aria-expanded={now}` nhưng thao tác bấm luôn gọi `journey.goto(g.from, true)`.

Người đọc đang ở sự kiện 21 bấm tiêu đề “Ra khỏi Ai Cập” với ý định gập hồi sẽ bị đưa về sự kiện 18.

Dấu ✓ cũng được suy ra từ thứ tự sự kiện, chưa phản ánh việc người dùng thực sự đọc hết hồi đó.

**Cách sửa:** Tách trạng thái bung mục lục khỏi `journey.index`. Nếu chủ đích là nhảy đến đầu hồi, bỏ ngữ nghĩa bung/gập và đặt tên hành động rõ ràng. Chỉ dùng dấu hoàn thành khi có dữ liệu tiến trình phù hợp.

#### 12. Nhãn địa danh bị ép sát mép, mất dấu phỏng đoán

**D/F · `features/stage/MapView.svelte:337–345, 429–434, 569–583, 595`**

Ảnh D điện thoại và hai ảnh F đều cho thấy “Bờ biển Ma-đi-an” nằm sát mép phải bản đồ. Dấu hỏi biểu thị vị trí phỏng đoán khó thấy hoặc bị cắt.

Đoạn kiểm tra va chạm bỏ qua trường hợp nhãn hiện tại vượt biên.

**Cách sửa:** Đo chiều rộng nhãn thực tế rồi tự đảo hướng trái/phải khi vượt biên. Trên bản đồ nhỏ, có thể ẩn nhãn dài vì địa danh đầy đủ đã xuất hiện ngay bên dưới.

#### 13. Thước hồi chưa tương tác và bị chồng ký hiệu

**D · `features/stage/ChartSheet.svelte:198–205, 275–280`**

Thước hồi có `aria-hidden="true"` và `pointer-events: none`. Người dùng không thể chọn hồi từ thước như định hướng xem trước trong `DESIGN.md`.

Ảnh điện thoại cho thấy hai dấu trạng thái liền nhau bị chồng một phần, đồng thời thước cắt qua chữ “Địa Trung Hải”.

**Cách sửa:** Cho phép chọn hồi để cập nhật `preview`, thêm tên truy cập và vùng bấm đủ lớn. Đặt hai dấu trạng thái ở hai phía của thước khi gần nhau. Dành vùng trống phía trên cho thước trong thuật toán bố trí nhãn.

#### 14. Một số chi tiết thị giác còn thiếu độ hoàn thiện

**D/F · `features/stage/ChartSheet.svelte:215, 233, 250–252, 271`; `features/workspace/Workspace.svelte:415–423`**

- Nút Gấp hải đồ có viền focus đen lớn, sát và bị cắt bởi mép trên trong ảnh D.
- Tranh xem trước khá nhỏ, nhạt và lọt thỏm trong khung.
- Danh sách desktop lộ nửa hàng phía trên, tạo cảm giác nội dung đè nhau.
- Hai nút tuyến F có cách xuống dòng thiếu cân bằng. “Tuyến phía nam” chiếm hai dòng trong khi “Tuyến Ả Rập” chỉ chiếm một.

**Cách sửa:** Đưa viền focus vào trong nút, giữ nguyên khả năng nhận biết focus. Giảm khoảng trắng trong khung tranh, căn hàng danh sách khi tự cuộn, thống nhất cách căn tên tuyến và nhãn Phỏng đoán.

## 3. Đối chiếu tiêu chí nghiệm thu

| Tiêu chí | Đánh giá | Nhận xét |
|---|---|---|
| AGY #3 — Tách `previewJourney` | ✅ Đạt về kiến trúc | Hai `Journey` riêng, đổi tuyến dùng chung đúng chủ đích |
| AGY #3 — Gấp lại và F5 giữ câu, giữ tuyến | ⚠️ Cần kiểm thử | Có cơ chế lưu nhưng tồn tại rủi ro neo cũ |
| DESIGN #4 — Ghim Suez → 22 → Đọc từ đây → Back | ❌ Chưa đạt | Vùng bấm ghim và lịch sử chưa đủ tin cậy |
| AGY #7 — Cột trái 232/200 px, gập dưới 1180 px | ✅ Đạt | Breakpoint đúng, hàng tối thiểu 44 px |
| AGY #7 — Tìm sự kiện theo hồi | ✅ Đạt | Dễ nhận biết ngay trong ảnh F |
| AGY #8 — Cột phải 320/288 px, gập dưới 960 px | ✅ Đạt về CSS | Cần kiểm tra thêm bố cục trung gian |
| AGY #8 — Hai nút tuyến, nhãn phỏng đoán | ⚠️ Đạt một phần | Chuột thao tác được, bàn phím sai |
| AGY #8 — Phiếu nhân vật, điểm dò 34% | ✅ Đạt cơ bản | Có phiếu và điểm dò đúng yêu cầu |
| AGY #8 — Cùng nơi không nhảy bản đồ | ⚠️ Cần kiểm thử | Có điều kiện giữ camera tại `MapView.svelte:448` |
| DESIGN — Không thành phần che nội dung | ❌ Chưa đạt | Toast che điều hướng trong cả hai ảnh F |

## 4. Các phép thử bắt buộc trước khi duyệt

| # | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Xuất 14:21 → mở hải đồ → tự chạy sang 22 → đổi tuyến → gấp → F5 | Vẫn ở 14:21, đúng tuyến mới |
| 2 | Chạm trực tiếp chấm ghim Suez → chọn 22 → Đọc từ đây → Back | Trở về đúng 14:21 |
| 3 | Lặp lại #2 nhưng Back ngay trong 100 ms | Không thoát khỏi sách |
| 4 | Đọc từ đây → F5 → Back → Forward → Back | Mỗi mục lịch sử giữ đúng câu |
| 5 | Focus nút tuyến, dùng `←` `→` | Chỉ đổi tuyến, sự kiện đọc không đổi |
| 6 | Mở Danh sách ở 390 × 844, 320 × 568 và màn ngang | Danh sách cuộn được, không mất nút điều khiển |
| 7 | Dùng bàn phím và trình đọc màn hình mở, xem, gấp hải đồ | Nút có tên, focus đúng, trạng thái được thông báo |
| 8 | Hiện thông báo cập nhật trên trang F | Trước/Tiếp theo và chữ Kinh Thánh vẫn đọc, bấm được |

---

## 5. Kết luận

| Lát | Phán quyết |
|---|---|
| **D — Tờ hải đồ** | **CẦN SỬA** |
| **F — Trang đọc ba cột** | **CẦN SỬA** |

Nên giữ hướng thiết kế hiện tại. Ưu tiên sửa lịch sử và neo câu, xung đột bàn phím, ký hiệu bản đồ, vùng chạm ghim và danh sách điện thoại trước khi tiếp tục trau chuốt thị giác.

**Điều kiện để duyệt vòng này là người đọc có thể tự do khám phá bản đồ và luôn tin rằng mình sẽ quay về đúng câu đã dừng.** Hiện tại giao diện đã truyền đạt được lời hứa đó, nhưng logic chưa bảo đảm thực hiện nhất quán.