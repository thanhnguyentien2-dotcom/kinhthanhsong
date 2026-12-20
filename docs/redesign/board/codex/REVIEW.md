# Hành Trình Kinh Thánh · Phản biện UX vòng 1

**Đề nghị chỉ có hai nơi để đến, Thư viện và Sách.** Trong sách, cho người đọc cuộn một cột văn bản. Tại chỗ đổi địa điểm, in một đoạn bản đồ ngay trên trang. Chạm vào đó để trải cả bản đồ ra, xem trước đường đi và các sự kiện. Khép lại vẫn còn nguyên câu đang đọc. Chỉ nút **Đọc từ đây** mới dời chỗ đọc khi xem trước.

Phép thử quyết định là Xuất 14:21. Tôi có thể xem giả thuyết vượt biển khác, theo đường đi sang chương 15, quay lại, đổi bản dịch và vẫn thấy câu 21 không? Nếu không, thiết kế đã để bản đồ giành quyền điều khiển cuốn sách.

Đánh giá độc lập từ ba ảnh đính kèm, brief, README, mã và dữ liệu trong kho. Chưa chạy ứng dụng hay thử với người đọc. Xếp hạng theo nguy cơ đọc sai, mất chỗ và tần suất bị cản trở. Số dòng dưới đây theo bản đang đọc. Tên thành phần Svelte viết tắt theo thư mục tính năng trong `src/lib/features/`.

## 1. Kiểm toán trải nghiệm, theo thứ tự cần giải quyết

| Hạng | Bằng chứng | Hậu quả và quyết định |
|---|---|---|
| 1 | `search/search.ts:83–112` nhận một từ bất kỳ trước số chương rồi chỉ xét văn bản và sự kiện của sách hiện tại. `CommandPalette:24–35,48–58` đặt câu trước và Enter chọn dòng đầu. | Trong Xuất, gõ “Giăng 3:16” có thể được mời đọc **Xuất 3:16**. Tên đầy đủ nhiều từ lại không khớp mẫu. Kiểm tra tên sách trước khi nhận tham chiếu. Không đoán khi mơ hồ. |
| 2 | `Workspace:208–223` chỉ lưu sự kiện, tuyến, tốc độ. `Reader:112–121,159–174` thay văn bản thì về đầu sự kiện, ghim câu chỉ xử lý một lần. `BookView:11–19` thay thế mục lịch sử. | Sau khi đọc 20 câu, đổi sang KJV có thể phải tìm lại giữa 31 câu. Nhảy qua mục lục rồi Back cũng không có mốc quay về trong sách. Lưu neo câu riêng, phân biệt cuộn với nhảy. |
| 3 | `LibraryBrowser:84–94` in sách chưa soạn bằng span. `Workspace:225–228` chọn sách đó từ tìm kiếm thì về trang chủ. `src/lib/content/page.server.ts:13–16` trả 404 khi thiếu bundle. `scripts/compact-build.mjs:13–15,37–38` còn bỏ file chữ tương ứng. | Brief §2 nói đọc được cả 66. Thực tế có 66 JSON mỗi bản đi kèm nhưng chỉ 5 thư mục sách minh họa. 61 tên còn lại là ngõ cụt. Đây là điều kiện phát hành, không thể sửa bằng đổi nhãn. |
| 4 | Ảnh desktop sáng 1440 × 779 CSS px dừng ở “CHƯƠNG 14”, chưa có câu 1. Ảnh điện thoại 390 × 844 bắt đầu chữ khoảng y=646, thanh đáy bắt đầu khoảng y=785. `Reader:413–430,573–577` xếp tranh 16:10, tiêu đề, lời dẫn, thông tin rồi mới đến chương. | Mỗi lần nhảy lại phải dọn gần một màn hình bằng ngón tay. Desktop lặp số 21 ở đầu, bên trái, giữa và phải. Dành phần đầu cho tựa, tranh vừa đủ, địa điểm và chữ. Chuyển lời dẫn dài vào chú giải. |
| 5 | Ảnh điện thoại, nhãn “Tranh, bản đồ, chi tiết” che thân Môi-se. Ảnh desktop, hai dải dọc đổi màu ở hai mép tranh, chân nhân vật chạm mép dưới. `Reader:415–421` dùng nhãn chung, `Stage:53–61,91–95` chỉ có Chi tiết khi có explain. Exod không có explain.json. | Che đúng chủ thể và hứa một thao tác không có. Giữ trọn khung SVG 400 × 300, đặt lệnh dưới hình, chỉ in lệnh tồn tại. |
| 6 | Ảnh trang chủ, dấu nặng của “Đọc” sát nét ngang “Thánh”, các dấu ở “thấy lịch / sử hiện ra” chen giữa hai dòng. `src/routes/+page.svelte:54–57,131–133` dùng chiều cao dòng 0,94 và ép khoảng chữ. `Reader:527–528,630–634` dùng 0,98 và 1,04. | Chữ Việt dễ dính dấu khi xuống dòng. Giảm cỡ tựa, tăng khoảng dòng, thử cả khi font thay thế đang hiện. Đây là lỗi bố trí chữ quan sát được, chưa có căn cứ quy cho bản văn 1925. |
| 7 | Ảnh desktop, bản đồ chỉ khoảng 276 × 190, dòng “Đoạn Kinh Thánh” bị mờ sau vùng chuyển bài. `Workspace:342–380,416–428` ghi độ chắc chắn ở lề rộng, điện thoại chỉ ghi tên. `MapView:258–271` để ghi chú trong title. | Người dùng điện thoại dễ hiểu “Bờ đông vịnh Suez” là vị trí đã xác định. Phải đặt “phỏng đoán” ngay lần đầu nêu tên, cho mở ghi chú và đổi tuyến ở cùng chỗ. |
| 8 | `Thread:71–80,140–161` chia đều chiều cao cho 34 nút, ảnh desktop cách khoảng 18 px. Bản ngang chỉ để nhìn. `Workspace:474–494` mở danh sách rồi bấm tự chạy lại đóng danh sách. `journey.svelte.ts:112–120` dừng 1,4 giây ở tốc độ chuẩn. | Chạm nhầm mốc rất dễ. Tự chạy kéo cả trang qua chương dài trong vài giây. Dùng hàng có tên và tham chiếu, phát trong bản đồ với nút dừng luôn ở đó. |
| 9 | `search/search.ts:64–69` trả lần xuất hiện đầu của người/nơi. `Workspace:225–233,366–371` nhảy thẳng hoặc in chuỗi tên. `Reader:237–252,444–450` chọn qua chương chỉ còn câu phía bắt đầu, aria-label câu đã tô thay tên truy cập bằng “Câu đã tô màu”. | Muốn biết Môi-se là ai có thể bị đưa về đầu sách. Muốn trích một đoạn có thể gửi thiếu câu. Cần xem trước kết quả, ghi rõ phạm vi và giữ lời câu trong tên truy cập. |
| 10 | Ảnh trang chủ, mục lục sau hai hàng bìa. `src/routes/+page.svelte:21–31,69–75,79–112` có lối tắt nhưng tìm tên tận dưới, bỏ tiến độ ở chỉ số 0. `Outline:22` tính theo chỉ số, trang chủ dòng 65 theo số thứ tự. | Mở lại sự kiện đầu có thể thấy nút đọc tiếp nhưng bìa chưa ghi chỗ đọc. Dùng duy nhất “Đang ở 1/34”, không suy diễn đã đọc xong bao nhiêu từ vị trí. |

## 2. Năm việc người đọc đến để làm

| Khi mở ứng dụng, tôi muốn… | Thứ phải thấy ngay khi làm việc đó |
|---|---|
| Đọc tiếp vài phút trên xe | Sách, tựa sự kiện, câu dở, bản đang hiện. Một chạm từ trang chủ, không qua trang tựa. |
| Mở đúng đoạn được đọc trong buổi nhóm | Ô tìm nhận “Xuất 14:21”, kết quả có tên sách và câu, bản dịch, câu trước và sau khi đến. |
| Chọn một sách để đọc tuần tự | Một tranh mời đọc, tên và lời dẫn từng sách khi chọn, số hồi, lối vào câu đầu, mạch cuộn không đứt. |
| Hiểu dân đi đâu, ai đi cùng, nghi lễ diễn ra thế nào | Điểm vừa rời, nơi đến và mức chắc chắn, người liên quan, tranh hoặc bước giải thích nếu có, lối về đúng câu. |
| Giữ lại hoặc gửi đoạn vừa đọc | Phạm vi câu, bản nguồn, Tô/Bỏ tô, Chép, Chia sẻ, xác nhận lưu cục bộ và cách tìm lại. |

## 3. Kiến trúc và quy tắc điều hướng

- **Thư viện** `/` dành cho chọn sách và trở lại. Một tranh chủ đạo lấy từ cảnh đang đọc, bên dưới là mục lục theo nhóm. Trên máy tính tên năm sách dàn ngang như mục lục in. Trên điện thoại là năm dòng có hình nhỏ. Tìm sách và toàn bộ 66 tên đặt ngay đầu, dùng chung với bộ chọn trong sách.
- **Sách** `/Exod` là một tài liệu. Trang tựa, hồi, sự kiện, chương và câu là các vị trí trong đó. `/Exod/ex-red-sea` trỏ vào cùng tài liệu. Hồi nhóm sự kiện, chương nhóm câu. Hai cách chia có thể cắt nhau, không ép mỗi chương thành một sự kiện. Mục lục cho nhảy theo cả hai.
- **Trong lúc đọc** luôn còn một hàng định vị 48 px trên cùng, không thanh đáy. Điện thoại có về thư viện, tên sách ngắn kèm chương mở mục lục, Bản đồ và Thêm. Thêm chứa Tìm, Đổi sách, bản dịch đang dùng, Aa, Câu đã tô. Máy tính để lộ các lệnh đó ngay trên cùng một hàng. Chương và tên sách cập nhật theo câu. Mọi thông tin khác cuộn cùng giấy. Không tự ẩn hiện hàng này theo chiều vuốt.
- **Khi cần tra** mở một lớp tạm. Mục lục mở ở hàng hiện tại. Bản đồ mở ở chặng hiện tại. Chúng dùng chung danh sách sự kiện. Người, nơi, tranh và giải thích đều có đường về chỗ gọi. Điện thoại dùng tấm trượt hoặc toàn màn hình, máy tính dùng hộp giữa trang, không ghim thêm cột.
- **Phương án bác bỏ** là ba đích Đọc / Bản đồ / Nhân vật có thanh tab cố định. Với hai chặng 21 và 22 cùng nơi, một ghim không xác định nổi câu phải trả về. Ba đích buộc người đọc tự nối lại ngữ cảnh. Tôi cũng bỏ phương án giữ bản đồ sống bên cạnh chữ vì phải dành chiều ngang và chuyển động liên tục cho thứ chỉ cần nhìn khi đổi nơi.

## 4. Đặc tả từng màn hình

Mỗi cặp dưới đây có điện thoại 390 px bên trái và máy tính 1440 px bên phải. Dấu ngoặc vuông chỉ thao tác. Các khung mô tả thứ tự và tỷ lệ tương đối, không phải lưới thẻ. Cùng cấu trúc cho sáng và tối.

### 4.1 Thư viện

~~~text
390                              1440
Hành Trình Kinh Thánh      [Aa]  Hành Trình Kinh Thánh                  [Aa]
[Tìm sách]         [66 sách]             [Tìm sách            ] [66 sách]
                                      
   ~ tranh Biển Đỏ ~                     ~~~  tranh Biển Đỏ  ~~~
[Đọc tiếp | Xuất 14:21  >]              [Đọc tiếp   Xuất 14:21   Vượt Biển Đỏ >]
 Vượt Biển Đỏ
Sách có minh họa                         Sách có minh họa
[Sáng-thế Ký             >]              [Sáng-thế] [Xuất] [Lê-vi] [Ru-tơ] [Ma-thi-ơ]
[Xuất Ê-díp-tô Ký    21/34]              Chọn theo nhóm    [Cựu Ước] [Tân Ước]
[Lê-vi Ký                >]              [Ngũ Kinh]  [Lịch sử]  [Văn thơ] ...
~~~

Lần đầu thay Đọc tiếp bằng “Bắt đầu với Sáng-thế Ký” và một câu giới thiệu. Giữ lời hứa “Đọc Kinh Thánh, thấy lịch sử hiện ra” thành hai dòng vừa, không chiếm cả màn hình. 66 sách mở mục lục đầy đủ, tìm tại chỗ, trở lại giữ nguyên từ lọc. Không ghi tiến độ chỉ vì đã xem bìa.

### 4.2 Mở sách

~~~text
[<] [Xuất Hành v] [Bản đồ] [...]  [Thư viện] [Xuất Ê-díp-tô Ký v]  [Bản đồ] [Tìm] [TT1925] [Aa]
                                          Xuất Ê-díp-tô Ký
Xuất Ê-díp-tô Ký                          40 chương   6 hồi   34 sự kiện
40 chương   6 hồi   34 sự kiện            Từ ách nô lệ ở Ai Cập đến núi Si-na-i...
Từ ách nô lệ ở Ai Cập...                  [Đọc từ 1:1]     [Mục lục]
[Đọc từ 1:1]   [Mục lục]                  ~ bản đồ toàn tuyến, ghi rõ giả thuyết ~
~ toàn tuyến phía nam ~                   I   Môi-se được gọi
I   Môi-se được gọi                       1   Bị áp bức ở Ai Cập
~~~

Trang tựa nằm ngay trước sự kiện 1. Cuộn để vào, không cần xác nhận. Nút Đọc từ 1:1 đặt thẳng vào câu. Sách đã mở thì vào neo cũ, mục lục luôn có “Trang tựa”. Xem tựa không xóa neo. Sách không có tuyến dùng tranh mở đầu duy nhất, không lặp ngay ở sự kiện đầu.

### 4.3 Đọc sự kiện

~~~text
[<] [Xuất 14 v] [Bản đồ] [...]    [Thư viện] [Xuất 14 v] [Đổi sách]    [Bản đồ] [Tìm] [TT1925] [Aa]
III   Ra khỏi Ai Cập   21/34                    III   Ra khỏi Ai Cập   21/34
Vượt Biển Đỏ                                    Vượt Biển Đỏ
      / trăng  \                                  / trăng trên biển \
     / ~ | | ~  \                                / ~~~   |  |   ~~~ \
     [Xem tranh]                                      [Xem tranh]
[Ê-tam ----o Bờ đông vịnh Suez]          [Ê-tam  ~~~~~~~~----o Bờ đông vịnh Suez]
 Tuyến phía nam · phỏng đoán               Tuyến phía nam · vị trí phỏng đoán
[Lời dẫn và nhân vật]                       [Lời dẫn và nhân vật]
Xuất 14:1–31      [TT1925]                  Xuất 14:1–31                   [TT1925]
1 Đức Giê-hô-va phán cùng                   1 Đức Giê-hô-va phán cùng Môi-se rằng:
Môi-se rằng: 2 Hãy truyền...                2 Hãy truyền cho dân Y-sơ-ra-ên...
~~~

Đặt mục tiêu thấy ít nhất ba dòng Kinh Thánh ở 390 × 844 và 1440 × 779 khi vào đầu sự kiện 21, cỡ mặc định. Tranh 240 × 180 hoặc 336 × 252, khung trọn vẹn, giấy hai bên không kéo giãn cảnh. Đoạn bản đồ cao 80/108 px, rộng 354/880 px, nhãn dài được xuống dòng bên dưới. Dùng SVG tĩnh từ đường và bờ biển địa phương, không vuốt hay bắt cuộn. Chạm tranh hoặc chú thích cùng mở hình lớn. Lời dẫn và nhân vật mở ngay dưới chú thích, phân biệt với bản văn bằng chữ giao diện. Nếu có giải thích, thêm “Xem 6 bước” ngay sau Xem tranh với số bước thật.

### 4.4 Từ sự kiện này sang sự kiện khác

~~~text
31 ...                            31 ...
--------------------------------                 --------------------------
22   Bài ca của Môi-se                           22   Bài ca của Môi-se
[Vẫn ở Bờ đông vịnh Suez]                        [Vẫn ở Bờ đông vịnh Suez · phỏng đoán]
... tranh và Xuất 15:1–21 ...                    ... tranh và Xuất 15:1–21 ...

[Mục lục Xuất Hành        x]             [Trang tựa]    Mục lục Xuất Hành            [x]
[Trang tựa] [Đến chương]                 [Đến chương 14]         [Câu đã tô]
III Ra khỏi Ai Cập                       III  Ra khỏi Ai Cập
[20 Trụ mây, trụ lửa]                    [20  Trụ mây, trụ lửa                     ]
[21 Vượt Biển Đỏ     đang đọc]           [21  Vượt Biển Đỏ       Xuất 14:1–31  hiện tại]
[22 Bài ca của Môi-se]                   [22  Bài ca của Môi-se  Xuất 15:1–21        ]
[< Trước]          [Sau >]               [< Trước]                             [Sau >]
~~~

Phần dưới là lớp mở bằng tên sách. Hàng hiện tại được đưa vào giữa vùng nhìn. Nhấn lại hàng đó về đầu sự kiện. Trước/Sau nhảy đúng một sự kiện, vô hiệu ở biên. Cuộn bình thường nối thẳng sang tựa kế, không lặp liên kết “tiếp theo”. Cùng nơi như 21 → 22 thì dùng một dòng vị trí có độ chắc chắn thay bản đồ lặp. Cuối sách hiện nguồn, bản quyền, “Về thư viện” và “Đọc lại từ đầu”, không tự chuyển sách.

### 4.5 Hành trình và bản đồ lớn

~~~text
[<] Hành trình  21/34      [x]   Hành trình Xuất Ê-díp-tô Ký   21/34   [Toàn tuyến] [x]
[Giả thuyết: Tuyến phía nam v]                  [Giả thuyết: Tuyến phía nam v]
[Toàn tuyến] [Về chặng]                  +-------------------------------------------+
+--------------------------+             | [+]  Ê-tam                               |
| [+]   Ê-tam              |             | [-]      \            ... tuyến khác      |
| [-]       \              |             |           o Bờ đông vịnh Suez ?          |
|            o Suez ?      |             | Natural Earth                 [Về chặng] |
| Natural Earth            |             +-------------------------------------------+
+--------------------------+             Đã qua --   Hiện tại o   Sắp tới ..   ? Phỏng đoán
[Bờ đông vịnh Suez]                       [Bờ đông vịnh Suez]   Vị trí phỏng đoán
Vị trí phỏng đoán                         [<] [Phát hành trình] [1x] [>] [Danh sách]
[<] [Phát] [1x] [>]                       21  Vượt Biển Đỏ       [Đọc từ đây]
[Danh sách] [Đọc từ đây]                  Đang đọc Xuất 14:21     [Trở về câu này]
~~~

Điện thoại dành khoảng nửa chiều cao cho bản đồ. Chú giải và nguồn mở bằng nút có tên, mức chắc chắn luôn hiện. Danh sách mở như 4.4 nhưng chọn hàng để **xem trước**, tiêu đề ghi “Xem trước chặng”. Chọn ghim có nhiều sự kiện thì liệt kê từng tựa và tham chiếu, không chọn hộ. Chặng đang đọc và chặng đang xem có nhãn riêng.

- Mở từ đoạn bản đồ thì đóng khung chặng, từ trang tựa thì thấy toàn tuyến. Kéo, chụm, nút +/− điều khiển camera. Kéo tay dừng phát và giữ khung đến khi bấm Về chặng hoặc chọn mốc khác. Không bắt cử chỉ ngoài mặt bản đồ.
- Dùng nét liền, nét đứt, số và hình để phân biệt đã qua, sắp tới và giả thuyết khác. Bộ chọn ghi cả mô tả hai tuyến từ `Exod/book.json`. Tại 21, đổi sang Ả Rập đổi đích sang **Bờ biển Ma-đi-an**, vẫn phỏng đoán (`events.json:490–510`, `content/places.json:268–280,362–373`). Lựa chọn tuyến áp dụng ngay cho sách, không đổi câu. Không mô tả quãng đường như số liệu lịch sử đã xác minh.
- Phát chỉ khi yêu cầu, hiện Dừng cùng vị trí, tốc độ 0,5 / 1 / 1,5 / 2×. Hết thì dừng, ghi “Phát lại từ đầu”. Ẩn tab, đóng bản đồ hoặc mở ghi chú thì dừng. Sách không có đường chỉ hiện địa điểm và danh sách, bỏ lệnh tuyến và phát đường. Nếu không có cả tọa độ, bỏ lệnh bản đồ.

### 4.6 Xem lớn, cùng một lớp với 4.5

~~~text
21  Vượt Biển Đỏ          [x]     21  Vượt Biển Đỏ                      [Bản đồ] [x]
+--------------------------+              +--------------------------------+
|       trăng, sao         |              |         trăng, sao             |
|    ~~~  |  |  ~~~        |              |     ~~~    |    |    ~~~       |
|         Môi-se           |              |            Môi-se              |
+--------------------------+              +--------------------------------+
Môi-se giơ gậy...                         Môi-se giơ gậy, nước Biển Đỏ rẽ...
[Bản đồ]  [Về câu đang đọc]               [Về câu đang đọc]

Lê-vi Ký    Chi tiết      [x]     Lê-vi Ký    Chi tiết                [Minh họa] [x]
      +-- mô hình --+                       +----- mô hình hội mạc -----+
      |   cổng sân  |                       |   o-------- Cổng sân      |
      +-------------+                       +---------------------------+
1/6   Người dâng đem...                     Bước 1/6   Người dâng đem...
[<] [Nhãn] [Đặt lại] [Sau >]                [< Trước] [Nhãn] [Đặt lại] [Sau >]
[Minh họa] [Bản đồ]                         [Bản đồ]    [Về câu đang đọc]
~~~

Điện thoại toàn màn hình, máy tính tối đa 1180 px. Chỉ một hình chính. Các lệnh liên quan thay nội dung tại chỗ, không mở chồng ba hộp. Hình lớn có mô tả scene.alt, nút phóng/thu và vừa khung, không khóa zoom trình duyệt. Mô hình cho xoay, đặt lại, danh sách nhãn và căn cứ nếu có. Bước sau đổi góc và lời giải thích, không đổi sự kiện. Đầu/cuối khóa đúng một nút. Ví dụ sáu bước lấy từ `Lev/explain.json → lev-burnt`. Không tạo ảnh mới. Nếu WebGL lỗi vẫn đọc được caption, nhãn và tham chiếu. Với bước cũ dùng ảnh, theo brief chỉ trình bày phần chữ/card và ghi nguồn liên quan, cần duyệt phần ý nghĩa mất đi trước khi bỏ hình.

### 4.7 Nhân vật và địa danh

~~~text
[<] Môi-se                [x]      Môi-se    Môsê, Moses                          [x]
Môsê, Moses                        Người được Đức Chúa Trời gọi để dẫn dân...
Người được Đức Chúa Trời...        Trong Xuất Ê-díp-tô Ký      [Đến lần hiện tại]
Trong sách này                     [21   Vượt Biển Đỏ          Xuất 14:1–31]
[21 Vượt Biển Đỏ]                  [22   Bài ca của Môi-se     Xuất 15:1–21]
[22 Bài ca của Môi-se]

[<] Bờ đông vịnh Suez     [x]      Bờ đông vịnh Suez    Vị trí phỏng đoán         [x]
Phỏng đoán · Tuyến phía nam        Nơi lên bờ theo giả thuyết phía nam.
Nơi lên bờ theo giả thuyết...      [Xem trên bản đồ]    [Đổi giả thuyết]
[Xem trên bản đồ]                  [21   Vượt Biển Đỏ]  [22   Bài ca của Môi-se]
[21 ...] [22 ...]
~~~

Chạm từng tên trong lời dẫn, chọn kết quả tìm hoặc tên điểm trên bản đồ. Hiện summary của người, note và certainty của nơi, bí danh nếu có. Dùng bốn nhãn “độ tin cậy cao / trung bình / phỏng đoán / trong vùng” theo schema, không nâng thành “chính xác”. Lọc các lần xuất hiện theo id và tuyến. Địa điểm chỉ thuộc tuyến khác phải nêu tuyến đó trước khi cho đổi. Từ mục tra cứu, chọn hàng có nhãn “Đọc” để nhảy. Từ bản đồ giữ quy tắc xem trước. Không gắn liên kết tự động lên từ trong Kinh Thánh.

### 4.8 Tìm và chọn sách

~~~text
[Tìm trong Xuất  14:21   ][x]     [Tìm trong Xuất Ê-díp-tô Ký     14:21       ] [Esc]
Câu                                Câu
[Xuất 14:21 · Vượt Biển Đỏ]        [Xuất 14:21      Vượt Biển Đỏ    TT1925          ]
Thử “bien do”, “moi se”            Sự kiện / Nơi / Người trong sách   •   Tên 66 sách

[<] Chọn sách             [x]      Chọn sách            [Tìm tên sách          ] [x]
[Tìm tên sách             ]        [Tất cả] [Cựu Ước] [Tân Ước]
[Tất cả] [Cựu Ước] [Tân Ước]       Ngũ Kinh
Ngũ Kinh                           [Sáng-thế Ký] [Xuất Ê-díp-tô Ký] [Lê-vi Ký]
[Sáng-thế Ký    có tranh]          [Dân-số Ký · chữ] [Phục-truyền Luật-lệ Ký · chữ]
[Xuất Ê-díp-tô Ký   21/34]         Lịch sử ...
~~~

Giữ ô tìm khi bàn phím ảo mở, cuộn riêng kết quả bên dưới. Ở thư viện chỉ tìm sách. Trong sách nhóm như CommandPalette, bỏ nhóm rỗng. Tìm không dấu, chấp nhận bí danh, không quảng cáo tìm toàn văn. Gõ tên sách khác kèm số thì hiển thị “Mở Giăng để đến 3:16”, chỉ xác nhận câu khi có văn bản đích. Tên không khớp thì đề nghị chọn sách. Sai số ghi “Xuất 14 có 31 câu”, cho sửa ngay. Không thấy tên thì giữ truy vấn, cho xóa bộ lọc. Chọn sách mở chỗ cũ hoặc trang tựa, không đánh mất neo sách trước. Khi chưa triển khai sách chữ, ghi rõ “Chưa mở được” và bỏ hành động dẫn về trang chủ.

### 4.9 Bản dịch và hiển thị

~~~text
Bản dịch                  [x]     Bản dịch                                      [x]
[Theo ngôn ngữ giao diện]          [Theo ngôn ngữ giao diện]    Hiện dùng TT1925
[o Truyền Thống 1925]              [o Bản Truyền Thống 1925]    Đi kèm
[  King James 1769]                [  King James Version 1769]  Đi kèm
YouVersion · cần mạng              YouVersion   [Lọc theo ngôn ngữ]
[... bản được cấp phép]            [... bản được cấp phép]      Cần mạng

Hiển thị                  [x]     Hiển thị                                      [x]
[Tiếng Việt] [English]             Giao diện    [Tiếng Việt] [English]
[Sáng] [Tối] [Tự động]             Màu giấy     [Sáng] [Tối] [Tự động]
[Có chân] [Không chân]             Kiểu chữ     [Có chân] [Không chân]
[A-]        3/5       [A+]         Cỡ chữ       [A-]  3/5  [A+]
Đức Giê-hô-va phán...              Đức Giê-hô-va phán cùng Môi-se rằng...
~~~

Chọn bản dịch bắt đầu tải, giữ nhãn bản đang hiện đến khi thành công. Chỉ liệt kê YouVersion khi cấu hình hỗ trợ. Đổi giao diện giữ bản chọn đích danh, chỉ mục Tự động mới đổi theo ngôn ngữ. Lưu ngay tại máy. Mẫu chữ lấy từ câu đang đọc. Đóng bảng giữ câu đó ở cùng độ cao trong vùng đọc.

### 4.10 Tô câu và tìm lại

~~~text
... 21 [đang chọn] ...             ... 21 [đang chọn] ...
... 22 [đang chọn] ...             ... 22 [đang chọn] ...
                                   [Xuất 14:21–22 | Tô | Chép | Chia sẻ | x]
Xuất 14:21–22 · TT1925    [x]
[Tô]    [Chép]    [Chia sẻ]         Câu đã tô trong sách                           [x]
                                   [Xuất 14:21     trích đầu câu...              ]
[Câu đã tô trong sách]             [Xuất 14:22     trích đầu câu...              ]
~~~

Chạm câu hoặc chọn chữ tự nhiên để mở thao tác. Điện thoại dùng tấm đáy tạm có chừa chỗ cho vùng chọn, máy tính neo cạnh vùng chọn. Ghi rõ chép **trọn câu** kèm bản nguồn. Chọn qua chương thì báo “Hãy chọn trong một chương”, không âm thầm rút đoạn. Đã tô hết thì Bỏ tô, chọn lẫn thì Tô cả đoạn. Dùng nền và gạch dưới, báo kết quả bằng văn bản. Chia sẻ dùng liên kết có phạm vi, dự phòng chép liên kết. Hủy chia sẻ giữ vùng chọn. Danh sách đã tô lấy theo sách và số câu, không phụ thuộc màu hay bản dịch.

### 4.11 Trạng thái đặc biệt

~~~text
390                               1440
[<] [Dân-số 1 v] [...]            [Thư viện] [Dân-số Ký 1 v] [Đổi sách] [Tìm] [TT1925] [Aa]
Chỉ có văn bản                    Dân-số Ký   •   Chỉ có văn bản    [Đến chương]
Chương 1   [TT1925]               Chương 1                           TT1925
1 ...                             1 ...

Đang mở sách...                   Đang mở Dân-số Ký...          [Về thư viện]
Đang tải KJV · vẫn đọc TT1925     Đang tải KJV   •   Vẫn hiển thị TT1925
Chưa tải được bản đã chọn         Chưa tải được bản đã chọn. Đang dùng TT1925. [Thử lại]
Đang dùng TT1925 [Thử lại]
Đã sẵn sàng ngoại tuyến           Đã lưu sách minh họa để đọc ngoại tuyến       [Đóng]
Mất mạng   [Xem sách đã lưu]      Mất mạng   [Xem sách đã lưu]                  [Đóng]
Có bản mới [Để sau] [Tải lại]     Có phiên bản mới             [Để sau] [Tải lại]
404 · Không tìm thấy đoạn         404   Không tìm thấy đoạn này
[Mở sách] [Thư viện]              [Mở Xuất Ê-díp-tô Ký]       [Về thư viện]
~~~

Các dòng là tình huống riêng. Sách chữ có mục lục chương, nhớ câu, tìm tham chiếu, tô và đổi bản như thường. Không dựng sự kiện giả. Tải lần đầu giữ tên sách, tải tranh giữ kích thước, lỗi tranh hiện mô tả. Lỗi bản dịch dùng đúng tên bản dự phòng từ shown, với 429 ghi thời gian chờ và khóa thử sớm. Không lặp yêu cầu. Thông báo mạng nhỏ trong luồng, đọc bằng vùng status. Chưa lưu sách thì nói rõ cần kết nối, cho thử lại. Mạng về báo một lần. Có bản mới thì chờ đồng ý, lưu neo trước khi tải lại. 404 chỉ cho Mở sách nếu mã sách hợp lệ. Không đánh đồng lỗi mạng với 404.

## 5. Hợp đồng tương tác

### Cuộn và quyền điều khiển

1. **Đọc bằng tay.** Một vùng cuộn dọc. Không lật bài bằng vuốt ngang, không cuộn hút vào tiêu đề. Giữ cách dò ở 34% chiều cao hữu dụng, tối đa 320 px, chờ cùng ứng viên 120 ms như `Reader:176–220`. Dò cả khối sự kiện và dòng câu gần nhất cắt đường ngang đó. Nếu đúng khoảng trống giữ mốc trước. Chạm đáy thật sự chọn mốc cuối dù đoạn cuối ngắn. Khi cuộn ngược áp dụng cùng quy tắc.
2. **Hai mức vị trí.** Tới tiêu đề mới thì cập nhật số sự kiện, chặng và URL bằng chỉ số nguyên, sự kiện 21 là i=20. Trong đoạn chỉ cập nhật neo chương:câu và độ lệch tương đối trong câu. Không biến tỷ lệ đọc chương thành quãng đường. Tới câu không gắn sự kiện vẫn cho đọc, chỉ báo chương và ẩn thông tin chặng cũ. Không dùng mức tô tuyến để tuyên bố người đọc đã đọc hết các câu trước.
3. **Nhảy chủ động.** Dừng phát, hủy yêu cầu cuộn cũ. Dựng chương trước, đo lại sau khi font và khung ổn định, đặt tựa hoặc câu dưới hàng định vị. Chặn đồng bộ ngược cho đến khi tới đích. Hủy ngay khi có thao tác người dùng, kể cả kéo thanh cuộn. Hiện `Reader:77–109,191–194,388–395` có cửa sổ chặn 1.500 ms và cờ thao tác, dễ bỏ qua cú vuốt ngay sau lệnh nhảy. Không giành lại vị trí bằng lần sửa trễ.
4. **Xem trước.** Tạo một Journey tạm từ chỉ số, tuyến và tốc độ hiện tại, đưa vào Stage và Outline khi mở bản đồ. Không nối tiến độ tạm với Reader, URL hoặc Đọc tiếp. Tuyến và tốc độ là tùy chọn dùng chung. Đóng thì hủy bộ đếm, trả câu. Đọc từ đây mới chép chỉ số đích sang Journey đọc và đặt vào tựa. Chạm xem tranh kế tiếp khi còn đang đọc câu cuối bài trước cũng theo quy tắc này.
5. **Lưu.** Ghi sau khi ổn định 300 ms và khi pagehide. Neo cục bộ theo sách gồm id sự kiện nếu có, chương, câu, tỷ lệ trong câu và bản đang hiện. Đổi cỡ, xoay máy, đổi ngôn ngữ hoặc bản dịch thì đo lại theo số câu, không theo scrollTop cũ. Thiếu câu tương ứng thì về đầu đoạn gần nhất và báo rõ. Không ghi chỗ tạm trong lúc khôi phục. Nếu lưu bị chặn, báo “Chỉ giữ trong lần mở này”.

### Địa chỉ và Quay lại

- Giữ đường dẫn tĩnh, cả `?e=` cũ. Ví dụ `/Exod/ex-red-sea?h=arabia&v=14:21-22`. Đường dẫn sự kiện ưu tiên hơn e. Ghim hợp lệ trong sự kiện ưu tiên hơn neo cũ. Nếu chỉ có v thì tìm sự kiện chứa câu. Nếu xung đột thì giữ sự kiện, báo không mở được câu đó. Bỏ tham số không hợp lệ. Ghim chỉ viền tạm, không ghi Marks. Gỡ v khi người đọc đã cuộn khỏi đoạn ghim.
- Phân biệt mở liên kết sự kiện với Đọc tiếp, liên kết vào tựa sự kiện, Đọc tiếp dùng neo cục bộ. Với sách trần ưu tiên neo đã lưu. Liên kết đích danh sự kiện 1 phải giữ `/Exod/ex-oppression`. Khi chia sẻ tuyến phải ghi cả `h=south` nếu đang chọn mặc định. Hiện `persist.ts:69–76` rút gọn cả hai khiến lựa chọn cũ của người nhận có thể thắng.
- Cuộn tự nhiên thay thế mục lịch sử. Nhảy có chủ ý từ mục lục, tìm kiếm, đổi sách hay Đọc từ đây thêm một mục sau khi lưu neo nguồn. Back khôi phục đúng neo, Forward trở lại đích. Không ghi lịch sử từng bước phát. Mỗi lớp tra cứu đang mở có trạng thái lịch sử tạm cùng URL, Back/Esc/Đóng gỡ lớp trên cùng trước. Khi chọn đích, thu các lớp rồi thêm đích một lần, tránh Back mở lại hộp vừa đóng. Mở thẳng từ bên ngoài thì Back theo trình duyệt, nút Thư viện vẫn dẫn về /.
- Ngoại tuyến cần kiểm tra đường lùi. `src/service-worker.ts:90–108` hiện cố chuyển sang sách bằng đường dẫn tương đối và bỏ truy vấn. Dùng URL tuyệt đối cùng nguồn, mang theo e, h và v hợp lệ khi trang sự kiện chưa lưu. Nếu chưa được phép đổi worker thì không hứa giữ đúng câu ở trường hợp này.

### Bàn phím, tiêu điểm và khả năng đọc

| Phạm vi | Hành vi |
|---|---|
| Trang sách | ⌘K/Ctrl K hoặc / mở tìm, [ mở mục lục, ←/→ nhảy sự kiện, Home/End đầu/cuối tài liệu. Space và Shift Space cuộn trang. Khác `Workspace:235–255`, Space chỉ phát khi ở điều khiển phát bản đồ. |
| Văn bản | Một điểm Tab vào câu đang đọc, ↑/↓ đổi câu, Enter hoặc Space mở thao tác, Esc trả về câu. Đọc rõ số, nội dung, trạng thái tô bằng mô tả bổ sung. Không thay nội dung bằng tên nút chung. |
| Hộp tra | Focus ô tìm hoặc tựa hộp, nền inert, Tab vòng trong hộp. ↑/↓ và Enter chọn kết quả, không chọn khi bộ gõ đang ghép chữ. Esc đóng từng lớp. Hỗ trợ nút đóng thay cho vuốt xuống, chỉ kéo ở tay nắm. |
| Bản đồ và mô hình | Phím mũi tên thuộc điều khiển đang focus. Có danh sách và nút trước/sau tương đương thao tác kéo. Không bắt phím tắt trang trong ô nhập, menu, vùng chọn chữ hoặc hộp nổi. |

Đóng trả focus về nút gọi bằng preventScroll. Nếu đã nhảy thì đặt focus vào tựa hoặc câu đích. Cuộn thụ động không cướp focus, không đọc to mỗi thay đổi. Mọi lệnh có đích chạm tối thiểu 44 × 44 CSS px, kể cả nút zoom, nguồn và đóng. Với câu ngắn trong dòng, cho chọn thêm qua lệnh “Chọn câu” trong Thêm với hàng 48 px, không nhồi nút vào khoảng cách dòng.

**Quy cách sáng/tối cho tất cả khung.** Dùng Literata và Be Vietnam Pro hiện có. Lề 18 px ở 390, cột giữa tối đa 660 px ở 1440. Tranh và bản đồ được vượt lề cột chữ, không chen chữ hai bên. Dưới 768 px dùng hàng gọn, ở giữa hai cỡ ưu tiên thu lệnh vào Thêm trước khi rút tên. Đề xuất thân bài 18/32 px trên điện thoại, 20/35 px trên máy tính ở mức giữa, 5 mức co giãn bằng rem. Tựa 32/42 và 44/56, cho xuống dòng ở khoảng trắng trước khi ngắt tên ghép. Không cắt dấu bằng chiều cao cố định.

Sáng dùng giấy #fcf9f1, mực #211f1a, phụ #5b574f. Tối dùng giấy #191e1c, mực #f0eadf, phụ #bfc7bc. Kiểm tra tối thiểu 4,5:1 cả số câu, chữ trên nền tô, nhãn bản đồ và trạng thái lỗi. Không đảo màu SVG ban đêm, giữ viền sáng cho tiêu điểm trên giấy tối. Khi giảm chuyển động, tắt rung, hạt, nét tự vẽ, nhấp nháy và bay camera. Phát theo yêu cầu chuyển từng mốc tĩnh. Chữ luôn đứng yên, kể cả khi bản đồ đang chạy.

## 6. Khả thi và thứ tự đầu tư

| Có thể giữ | Phải viết thêm hoặc điều chỉnh |
|---|---|
| Journey.set/goto/seek, index, legT, tốc độ và giả thuyết (`src/lib/engine/journey.svelte.ts:23–93`). | Hai đối tượng cùng lớp cho đọc và xem trước, chỉ một đối tượng ghi chỗ đọc. Tách lệnh nhảy khỏi thay đổi do cuộn. Không thay công thức ceil hoặc schema. |
| Reader chia đoạn theo verseIndex, chỉ dựng tranh lân cận, content-visibility cho chương (`Reader:41–62,417–419,503–509`). Outline có nhóm hồi và hàng tối thiểu 48 px. | Neo câu và lịch sử, mục lục chương, trạng thái trang tựa riêng. Cải thiện cách đo khi font và bản dịch đổi. |
| `schema.ts:8–42,95–133,169–183` có aliases, summary, note, certainty, tọa độ, đường, hồi và bước giải thích. MapView đã có nền cục bộ, tránh trùng nhãn, đóng khung chặng và vẽ legT (`MapView:148–212,258–305,387–435`). | Sinh đoạn bản đồ SVG hai kích thước từ dữ liệu hiện có, chiếu cùng hệ với nền, cắt theo bounds, lưu theo sách/chặng/tuyến. Chỉ dựng một MapLibre khi mở lớn. Thêm ghim tương tác, bảng lần xuất hiện, giữ camera khi kéo. Không tự nối đường nếu thiếu GeoJSON. |
| Tìm không dấu, nhóm kết quả, dịch theo sách, BookText, Marks theo chương:câu (`marks.svelte.ts:1–35`). | Kiểm tra tiền tố tham chiếu ở lớp nhập liệu, xây danh sách đã tô, báo lỗi lưu thay vì nuốt lỗi. Người/nơi trong sách suy ra từ events, không cần viết tiểu sử mới. Tìm người xuyên sách cần chỉ mục build mới, để ngoài vòng này. |
| Hai bộ văn bản tĩnh và cơ chế lưu ngoại tuyến có sẵn. | Đọc sách chữ cần nhánh tải từ canon và JSON, trang tĩnh cho mã hợp lệ, Reader nhận văn bản không phụ thuộc events[0], sửa liên kết và build compact. Không truyền mảng sự kiện rỗng vào Workspace đang đọc current.id. Kiểm lại ngân sách file và dung lượng cài vì worker chọn theo trang sách prerender (`src/service-worker.ts:29–42`). |

**Ranh giới quyết định.** Trong phạm vi chỉ thay UI có thể làm lại toàn bộ trải nghiệm năm sách. Đọc đủ 66 theo brief cần mở rộng phần tạo trang và đóng gói, khôi phục liên kết ngoại tuyến cần sửa worker. Tách thành hạng mục tích hợp rõ ràng để chủ tọa không duyệt một bản vẽ vượt quá khả năng bản phát hành. Không cần tài khoản, máy chủ hay thêm sự kiện giả.

### Thứ tự triển khai

- **Must · bắt buộc.** Trước tiên dựng lát cắt Xuất 14 → 15 với một cột, hàng định vị, neo câu, tìm đúng sách, Back, chia sẻ, tô, chọn bản dịch, sáng/tối, bàn phím. Tiếp đến thư viện, mục lục, tranh, bản đồ trong trang và xem lớn, tuyến, phát tạm, Chi tiết, lỗi và PWA. Đọc 61 sách chữ là bắt buộc để đạt brief đầy đủ, có phụ thuộc tích hợp ở trên.
- **Should · nên làm ngay sau đó.** Mở hồ sơ người/nơi từ ghim, danh sách câu đã tô, ghi rõ sách nào lưu được ngoại tuyến, thử nghiệm tên dài và nhãn chồng trên bản đồ ở mọi sách. Bản đầu vẫn phải đọc được thông tin người/nơi từ lời dẫn.
- **Could · có thể để sau.** Nhớ góc nhìn bản đồ trong phiên, lưu bước giải thích vừa xem, tìm lần xuất hiện xuyên sách nếu có chỉ mục tĩnh. Không phụ thuộc các mục này để dùng luồng chính.

### Ba rủi ro lớn nhất và phép thử chặn phát hành

1. **Nhảy sai câu.** Mở liên kết Xuất 14:21–22 với h=arabia, đổi TT1925 → KJV, tăng chữ hai mức, xoay ngang, nhảy 22 rồi Back. Câu 21 phải còn trong vùng nhìn, không quay về tựa. Vuốt ngay trong lúc nhảy không bị kéo ngược. Kiểm tra thêm sự kiện 1, cuối sách và truy vấn Giăng 3:16 khi đang ở Xuất.
2. **Xem bản đồ ghi đè chỗ đọc.** Từ 14:21 phát sang 22 cùng địa điểm, đổi tuyến, đóng và tải lại. Vẫn là 14:21, tuyến mới đúng. Lặp lại bằng Đọc từ đây thì phải sang 22. Thử Lê-vi Ký không đường, bước 6/6, mất WebGL và giảm chuyển động. Không phát sinh nhiều canvas theo số sự kiện.
3. **Bản build khác bản thiết kế.** Kiểm bản thường và compact với Dân-số Ký, liên kết sự kiện chưa mở khi offline, YouVersion lỗi 429, storage bị chặn, cập nhật giữa đoạn. Kiểm 390 × 844, 1440 × 779, 320 px và zoom 200%, Việt/Anh, sáng/tối. Đo vùng chạm và tương phản trên bản dựng. Chưa coi các phép thử này là đã đạt.

## 7. Năm điều sẽ bảo vệ và năm điều sẽ bỏ

| Bảo vệ | Bỏ |
|---|---|
| 1. Mở lại đúng câu kể cả sau đổi bản dịch. | 1. Đưa về đầu sự kiện mỗi khi văn bản thay đổi. |
| 2. Thấy chữ Kinh Thánh ngay màn đầu của sự kiện 21. | 2. Cụm tranh lớn, lời dẫn và siêu dữ liệu lặp trước câu đầu. |
| 3. Bản đồ ngay chỗ đổi nơi, kèm mức chắc chắn. | 3. Bản đồ bé cố định, ray 34 chấm và cột ghi chú. |
| 4. Xem thử đường đi mà không mất chỗ đọc. | 4. Space phát toàn trang và tự cuộn văn bản theo bộ đếm. |
| 5. Mọi lệnh phải dẫn đúng nội dung đã hứa. | 5. Nhãn Chi tiết khi không có bước, tên sách bấm về trang chủ và kết quả sai sách. |
