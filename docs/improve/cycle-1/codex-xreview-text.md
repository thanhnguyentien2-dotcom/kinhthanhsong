# Cross-review dữ liệu VI1925 và KJV

**Kết luận:** Không phát hiện thay thế sai do ba commit được review. Tuy nhiên, VI1925 vẫn còn **4 câu lỗi mã ký tự rõ ràng** và nhiều câu bị lỗi đánh máy, lặp chữ hoặc mất nội dung từ trước.

Mình đã kiểm tra bằng `git show`, đối chiếu dữ liệu trước và sau từng commit, quét toàn bộ 31.102 câu của mỗi bản dịch. Không sửa file nào.

## 1. Đánh giá từng commit

| Commit | Phạm vi | Kết quả |
|---|---|---|
| `c00ac92` | 1.885 câu VI1925 | Không phát hiện thay thế sai |
| `6a7b554` | 5.844 câu KJV | Không phát hiện cắt mất lời Kinh Thánh |
| `64a32b5` | 2 câu VI1925 sửa tay | Cả hai đều đúng |

### `c00ac92` — Chuyển mã VNI

Đã đọc lại **40 câu chọn ngẫu nhiên** với seed `1925` và kiểm tra toàn bộ 38 cặp từ trước/sau khác nhau.

Một số trường hợp đáng chú ý:

| Trước | Sau | Số lần | Đánh giá |
|---|---|---:|---|
| `Aáy` | `Ấy` | 654 | Đúng |
| `Aùp` | `Áp` | 529 | Đúng |
| `Eùp` | `Ép` | 209 | Đúng |
| `Oâi` | `Ôi` | 100 | Đúng |
| `Eân` | `Ên` | 87 | Đúng |
| `Aït` | `Ạt` | 66 | Đúng |
| `Eách` | `Ếch` | 23 | Đúng trong tên riêng |
| `Uûa` | `Ủa` | 8 | Đúng |
| `Eâch` | `Êch` | 1 | Hợp lý trong Êch-ta-chy |
| `Biển-dỏ` | `Biển-đỏ` | 1 | Đúng, Xuất Ê-díp-tô Ký 13:18 |

Không tìm thấy trường hợp chữ hoa đầu từ kết hợp với ký tự tiếng Việt hợp lệ bị chuyển nhầm trong dữ liệu hiện có.

Hai câu đã được script sửa một phần nhưng vẫn còn lỗi khác từ trước là Sáng-thế Ký 20:13 và Phục-truyền Luật-lệ Ký 3:8.

### `64a32b5` — Hai câu sửa tay

| Vị trí | Trước | Sau |
|---|---|---|
| Công vụ 17:23 | `THù CHúA KHÔNG BIôT` | `THỜ CHÚA KHÔNG BIẾT` |
| Giăng 19:19 | `JÊSUS NGƯùI NA-XA-RẵT, Là VUA DĂN GIU-ĐA` | `JÊSUS NGƯỜI NA-XA-RÉT, LÀ VUA DÂN GIU-ĐA` |

Cả hai đều hợp lý về nội dung, dấu tiếng Việt và cách viết hoa.

## 2. Lỗi chắc chắn

### Mã ký tự cũ còn sót trong VI1925

| Vị trí | Hiện tại | Nên là |
|---|---|---|
| Sáng-thế Ký 40:12 | `-nghiÞa chiêm bao ðoì laÌ thêÒ nâÌy: Ba nhaÌnh nho týìc laÌ ba ngaÌy.` | `Ý nghĩa chiêm bao đó là thế nầy: Ba nhành nho tức là ba ngày.` |
| Sáng-thế Ký 40:18 | `-nghiÞa chiêm bao nâÌy laÌ, ba gioÒ, týìc laÌ ba ngaÌy.` | `Ý nghĩa chiêm bao nầy là, ba giỏ, tức là ba ngày.` |
| Ê-sai 55:8 | `týõÒng ta chãÒng phaÒi yì týõÒng caìc ngýõi, ðýõÌng lôìi caìc ngýõi chãÒng phaÒi ðýõÌng lôìi ta.` | `Ý tưởng ta chẳng phải ý tưởng các ngươi, đường lối các ngươi chẳng phải đường lối ta.` |
| Ma-thi-ơ 6:10 | `Cha ðýõòc nên, õÒ ðâìt nhý trõÌi!` | `Ý Cha được nên, ở đất như trời!` |

**Điểm đáng chú ý:** Cả bốn câu đều có dấu hiệu mất chữ `Ý` ở đầu một cụm từ. Dạng lỗi `ð`, `Þ`, `õ`, `ý`, `Ì`, `Ò` cũng khác với nhóm VNI mà script hiện tại xử lý.

Ê-sai 55:9 ngay sau đó có cụm `ý tưởng ta cao hơn ý tưởng các ngươi`, củng cố cách phục hồi Ê-sai 55:8.

### Lỗi văn bản khác phát hiện trong lúc quét

Các lỗi dưới đây đã tồn tại trước các commit được review.

| Vị trí | Hiện tại | Nên là |
|---|---|---|
| Sáng-thế Ký 20:13 | `làm cco tôi pưu lạc` | `làm cho tôi lưu lạc` |
| Dân-số Ký 7:37 | `nơi thánhhh` | `nơi thánh` |
| Phục-truyền 3:6 | `connnnn trẻ` | `con trẻ` |
| Phục-truyền 3:8 | `Ạt-nnôn` | `Ạt-nôn` |
| I Sa-mu-ên 16:2 | `rằng: g: àm sao tôi đii đó được?` | `rằng: Làm sao tôi đi đó được?` |
| I Sa-mu-ên 16:2 | `ngggggggơi` | `ngươi` |
| II Sa-mu-ên 12:5 | `đđng chết` | `đáng chết` |
| Thi-thiên 106:47 | `danh thánh Chúa, úa, Và` | `danh thánh Chúa, Và` |
| Thi-thiên 106:47 | `sự ngợ hen Chúaa` | `sự ngợi khen Chúa` |
| Ê-sai 23:16 | `mầyầyy` | `mầy` |
| Giê-rê-mi 38:7 | `quănăng Giê-rê-mi` | `quăng Giê-rê-mi` |
| Mác 3:22 | `nhờờờờờờ chúa quỉ mà ttttttrừ quỉ` | `nhờ chúa quỉ mà trừ quỉ` |

Riêng `Ạt-nôn` xuất hiện đúng 24 lần trong dữ liệu hiện tại, bao gồm Phục-truyền 3:12 cùng chương, nên có thể sửa với độ tin cậy cao.

## 3. Nghi vấn

Các trường hợp này cần đối chiếu bản VI1925 chuẩn trước khi phục hồi nguyên văn. Một số chắc chắn bị hỏng nhưng chưa đủ căn cứ xác định chính xác phần đã mất.

| Vị trí | Hiện tại | Đề xuất / nhận xét |
|---|---|---|
| Các Quan Xét 7:11 | `cóóóóóómạnh mà hãm dinh` | Có thể là `có sức mạnh mà hãm dinh`. Có dấu hiệu mất chữ. |
| II Sa-mu-ên 12:6 | `giá chiên conkhông có lòng thương xót` | Có khả năng mất cả một cụm từ giữa `con` và `không`. KJV có thêm ý vì người đã làm việc ấy. |
| I Các Vua 11:1 | `tức là người n Ê-đôm, Si-đôn, và Hê-tít` | Có khả năng mất tên dân Mô-áp và Am-môn. KJV có đủ hai dân này. |
| Châm-ngôn 8:24 | `Thì ta đã s sh ra rồi.` | Khả năng cao là `Thì ta đã sanh ra rồi.` |
| Ê-sai 57:3 | `người đĩ thõa kia` | Có thể là `đĩ thỏa`. Cần kiểm tra chính tả bản in cũ. |
| Lu-ca 11:34 | `mắt ngươi sõi sàng` | Cách viết bất thường, cần đối chiếu bản gốc trước khi sửa. |
| Giăng 12:6 | `-Người nói vậy` | Dấu `-` đầu câu có thể là ký tự thừa. |
| Mác 16:20 | `mà làm cho v????` | **Mất phần cuối câu.** Khả năng có cụm `vững đạo`, cần phục hồi từ nguồn chuẩn. |

Mình không coi những từ như `dõng sĩ`, `õng ẹo`, `suýt`, `Xuýt`, `chõng`, `cõi` là lỗi mã chỉ vì chúng chứa ký tự nằm trong danh sách nghi vấn.

## 4. KJV — Kiểm tra việc bỏ chú thích

Đã đối chiếu toàn bộ dữ liệu trước và sau `6a7b554`.

| Hạng mục | Kết quả |
|---|---:|
| Tổng số câu | 31.102 |
| Câu bị thay đổi | 5.844 |
| Đoạn chú thích bị loại bỏ | 6.959 |
| Câu bị mất hoàn toàn | 0 |
| Thay đổi số lượng chương/câu | 0 |
| Nhãn dạng `chương.câu` còn sót | 0 |
| Đoạn bị cắt không có dấu `:` của chú thích | 0 |

Mọi câu thay đổi đều giữ nguyên phần văn bản đứng trước nhãn chú thích tương ứng, ngoại trừ khoảng trắng cuối câu.

Các nhóm chú thích chính bị loại bỏ gồm:

- `Heb.` — 4.034 đoạn.
- `or,` — 2.487 đoạn.
- `also` — 152 đoạn.
- `that` — 143 đoạn.
- `Chaldee,` — 74 đoạn.
- `Gr.` — 26 đoạn.

### Trường hợp dễ gây hiểu nhầm

**I Sử-ký 21:11** là câu duy nhất trong 5.844 câu thay đổi kết thúc bằng chữ cái thay vì dấu câu.

Trước:

> Thus saith the LORD, Choose thee21.11 Choose…: Heb. Take to thee

Sau:

> Thus saith the LORD, Choose thee

Câu 21:12 tiếp tục bằng `Either three years’ famine; or three months…`, nên việc cắt tại đây hợp lý.

Ngoài ra, `Or,` ở Gióp 6:23 và Rô-ma 10:7 là thành phần của lời Kinh Thánh, được giữ lại đúng.

**Không phát hiện chú thích KJV còn sót hoặc lời Kinh Thánh bị cắt nhầm** qua các kiểm tra trên. Kết luận này dựa trên diff và cấu trúc văn bản trong repo, chưa phải đối chiếu độc lập từng câu với một ấn bản KJV chuẩn bên ngoài.

## 5. Khuyến nghị

| Ưu tiên | Công việc |
|---|---|
| P1 | Phục hồi 4 câu lỗi mã, đặc biệt Ma-thi-ơ 6:10 và Ê-sai 55:8. |
| P1 | Đối chiếu nguồn chuẩn cho Mác 16:20, I Các Vua 11:1 và II Sa-mu-ên 12:6 vì có dấu hiệu mất nội dung. |
| P2 | Sửa các lỗi lặp ký tự và đánh máy đã xác định. |
| P2 | Bổ sung kiểm tra tự động cho `Þ`, `ð`, dấu lặp bất thường, `????` và ký tự lặp từ ba lần liên tiếp. |
| P3 | Giữ nguyên script KJV hiện tại, bổ sung kiểm tra hồi quy cho số chương, số câu và phần văn bản trước nhãn chú thích. |

**Verdict: Approve cả ba commit về phạm vi thay đổi.** Nên mở một đợt sửa dữ liệu VI1925 riêng cho các lỗi tồn đọng kể trên. Không cần revert commit nào.