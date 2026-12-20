# Hành Trình Kinh Thánh — 12 ý tưởng để những trang sách trở nên sống động

> Hãy tưởng tượng người đọc đặt ngón tay lên màn hình, khẽ cuộn xuống. Gió bắt đầu thổi trên mặt biển. Tà áo Môi-se lay động. Hai bức tường nước từ từ dựng lên, để lộ một con đường màu cát ướt. Những bóng người nhỏ bé bắt đầu bước đi.
>
> Người đọc dừng tay. Trước mắt họ là khoảng lặng giữa hai vách biển.
>
> Và bên dưới, lời Kinh Thánh vẫn nằm yên trên trang giấy.

## Tinh thần thiết kế

Tôi muốn **Hành Trình Kinh Thánh giống một cuốn sách tranh màu nước có sự sống**. Có những chuyển động nhỏ đến mức phải nhìn lần thứ hai mới nhận ra. Cũng có những khoảnh khắc đủ lớn để người đọc muốn gọi một người bên cạnh cùng xem.

Ba nguyên tắc nghệ thuật xuyên suốt:

- **Nét mực có hơi thở.** Áo vải lay trong gió, mặt nước loang màu, ánh sáng thấm qua giấy, những bước chân có trọng lượng.
- **Chuyển động có ý nghĩa.** Nhân vật chuyển động vì câu chuyện đang diễn ra. Khi Môi-se quỳ trước bụi gai, sự bất động của ông cũng là một phần của trải nghiệm.
- **Biết dành chỗ cho sự tĩnh lặng.** Cảnh càng thiêng liêng, càng cần tiết chế. Không phải đoạn Kinh Thánh nào cũng cần hoạt hình.

### Nền tảng kỹ thuật hiện có

Sau khi đọc mã nguồn, tôi thấy ứng dụng đã có một nền móng khá thuận lợi để thử nghiệm những ý tưởng này.

| Thành phần | Khả năng có thể tận dụng |
|---|---|
| `src/lib/scene/Sketch.svelte` | Dựng tranh SVG từ dữ liệu, có lớp trời, ánh sáng và hiệu ứng rung nét vẽ |
| `src/lib/scene/motion.ts` | Nội suy vị trí, độ xoay, kích thước và độ mờ của từng vật thể |
| `src/lib/scene/prims.ts` | Các hình vẽ bằng code, thuận lợi để phát triển nhân vật và đạo cụ |
| `src/lib/scene/Particles.svelte`, `emitters.ts` | Hạt lửa, bọt nước, bụi cát, ánh sao và các nguồn phát hạt |
| `src/lib/features/stage/Stage.svelte` | Điều phối tranh, bản đồ và chế độ giải thích chi tiết |
| `src/lib/features/stage/MapView.svelte` | MapLibre, đường hành trình, vị trí dọc tuyến và các giả thuyết địa lý |
| `src/lib/engine/journey.svelte.ts` | Tiến độ hành trình và `legT` của từng chặng |
| `src/lib/engine/quality.svelte.ts` | Cấu hình đồ họa theo khả năng thiết bị |
| `content/books/Exod/scenes.json` | Đã có 34 cảnh, từ rương sậy trên sông Nin đến Đền Tạm |

Đặc biệt, cảnh `red-sea` đã có hai `waveWall` dịch ra hai phía, đoàn người thay đổi kích thước và vị trí, Môi-se đứng giơ gậy. Đây là chất liệu rất tốt để phát triển một cảnh có nhịp kể chuyện rõ ràng hơn.

### Quy ước chung cho cả 12 ý

- Toàn bộ hoạt hình nằm trong khung tranh, bản đồ hoặc vùng trang trí được dành sẵn. Không có vật thể chạy ngang chữ Kinh Thánh.
- Khi bật `prefers-reduced-motion`, hiển thị bố cục tĩnh hoàn chỉnh. Tắt cả chuyển động theo cuộn, chuyển cảnh, rung nét, hạt và chuyển động camera.
- Ưu tiên SVG, CSS và JavaScript có sẵn trong trình duyệt. Chỉ chạy hiệu ứng khi khung hình đang được nhìn thấy.
- Các con số dung lượng dưới đây là **ước tính tăng thêm sau nén**, chưa qua đo đạc bản build. Không tính lại Svelte, MapLibre và các thư viện hiện có.
- **S** là thử nghiệm nhỏ, **M** cần phối hợp vài thành phần, **L** cần phát triển thêm hệ thống hoặc đầu tư đáng kể vào mỹ thuật.

---

# 01. Những bước chân trên trang giấy

*Nhân vật · Cuộn trang · Dấu ấn riêng của ứng dụng*

### Khoảnh khắc trải nghiệm

Đêm xuống trên Ai Cập. Phía xa là những mái lều xanh thẫm. Trên nền cát vàng nhạt, một đoàn người đang rời thành.

Người đọc cuộn xuống.

Một người đàn ông chống gậy bước đi. Phía sau ông, một người mẹ ôm con, một đứa trẻ bước hai bước ngắn để theo kịp người lớn. Con chiên cuối đoàn khựng lại, rồi chạy vài bước nhỏ.

Tà áo của họ hơi nghiêng theo chiều gió. Sau mỗi bước chân, một vệt màu nâu nhạt in trên cát rồi tan dần.

Khi người đọc ngừng cuộn, đoàn người dừng lại. Một người quay đầu nhìn về phía sau.

Ở một câu chuyện khác, Ru-tơ cúi xuống nhặt những bông lúa còn sót lại, đứng lên, bước thêm một đoạn rồi lại cúi xuống.

### Vì sao hấp dẫn

Đây có thể trở thành nét nhận diện dễ nhớ nhất của ứng dụng. Những nhân vật nhỏ khiến người đọc cảm nhận được khoảng cách, thời gian và sức nặng của hành trình.

Chuyển động được biên đạo theo hoàn cảnh. Đoàn người rời Ai Cập bước đi khẩn trương. Người già chống gậy đi chậm. Ru-tơ làm việc kiên nhẫn. Môi-se đứng trước bụi gai thì hoàn toàn bất động.

### Cách làm

- Phát triển hình `person` thành các nhóm SVG riêng cho thân, đầu, tay, chân, gậy và vạt áo.
- Tạo một bộ tư thế cơ bản gồm `walk`, `hurry`, `kneel`, `gather`, `carry`, `stand`.
- Dùng quãng đường thực tế nhân vật đã đi để tính pha bước chân. Điều này giúp bàn chân ít bị trượt trên mặt đất.
- Lấy tiến độ từ `journey.legT` hoặc tiến độ câu đọc chi tiết hơn.
- Chỉ hoạt họa 2–4 người ở tiền cảnh. Đám đông phía sau vẫn là hình vẽ đơn giản.
- Khi cuộn ngược nhanh, đưa nhân vật về bố cục tương ứng mà không phát cảnh đi giật lùi.

**Tệp chính:** `src/lib/scene/prims.ts`, `motion.ts`, `Sketch.svelte`, `content/books/Exod/scenes.json`.

**Tệp đề xuất thêm:** `src/lib/scene/actors.ts`.

**Thư viện thêm:** Không, 0 KB. Mã và hình SVG mới khoảng 6–12 KB.

**Độ khó:** M.

**Rủi ro:** Nhân vật dễ trông như con rối hoặc hoạt hình thiếu nhi. Cần thử nghiệm dáng người, độ dài bước, trọng tâm cơ thể và chuyển động vải trước khi nhân rộng.

---

# 02. Biển mở ra dưới ngón tay

*Cuộn trang · Điện ảnh · Khoảnh khắc lớn*

### Khoảnh khắc trải nghiệm

Người đọc đến Xuất Ê-díp-tô Ký 14.

Màn đêm màu chàm. Mặt biển nằm ngang, hơi ánh bạc. Phía trước là Môi-se, nhỏ bé giữa khoảng trời rộng.

Khi từng câu đi qua dòng đọc, bức tranh thay đổi theo năm nhịp.

| Nhịp | Điều diễn ra trong tranh |
|---|---|
| 1. Trước biển | Đoàn người đứng sát bờ. Mặt nước còn nguyên vẹn. |
| 2. Gió nổi | Những đường mực dài quét ngang mặt nước, áo choàng nghiêng theo gió. |
| 3. Biển rẽ | Một khe sáng mảnh xuất hiện ở giữa biển. Hai khối nước xanh ngọc dần dựng lên. |
| 4. Đất khô | Con đường màu đất son kéo sâu đến tận chân trời. Một vài giọt nước rơi từ mép vách. |
| 5. Đi qua | Những bóng người bắt đầu tiến vào, nhỏ dần giữa hai bức tường nước khổng lồ. |

Điểm đắt giá nhất là khi khe sáng đầu tiên xuất hiện. Chỉ một đường màu giấy rất mảnh giữa cả một khối xanh đậm.

Người đọc có thể dừng ở bất cứ đâu để ngắm.

### Vì sao hấp dẫn

Sự khác biệt về tỷ lệ giữa con người và thiên nhiên tạo cảm giác choáng ngợp. Việc để cảnh mở ra cùng lời đọc giúp người dùng dành thời gian cho từng câu.

Không có nút làm phép lạ, không có thao tác chiến thắng. Sự kiện diễn ra theo trình tự của bản văn.

### Cách làm

Tận dụng trực tiếp cảnh `red-sea` hiện tại.

- Bổ sung khoảng tiến độ riêng cho từng vật thể, chẳng hạn `start` và `end`, thay vì để mọi `from` cùng nội suy trên toàn chặng.
- Dùng SVG `clipPath` để mở dần con đường đất khô.
- Phát triển `waveWall` thành ba lớp màu nước có mép loang khác nhau.
- Dùng nguồn bọt nước trong `emitters.ts`, giới hạn tại mép vách.
- Liên kết các nhịp với câu đang đọc trong `Reader.svelte`. Dùng `legT` làm phương án dự phòng khi chưa xác định được câu.
- Thiết bị yếu chỉ cần hai vách nước, con đường và đoàn người.

**Tệp chính:** `content/books/Exod/scenes.json`, `src/lib/scene/motion.ts`, `prims.ts`, `Sketch.svelte`, `emitters.ts`, `src/lib/features/reader/Reader.svelte`.

**Thư viện thêm:** Không, 0 KB. Mã và lớp tranh mới khoảng 5–10 KB.

**Độ khó:** M.

**Rủi ro:** Cuộn quá nhanh có thể bỏ qua khoảnh khắc biển mở. Không nên khóa cuộn hoặc ép người dùng xem hết cảnh. Mỗi trạng thái trung gian phải tự tạo thành một bức tranh đẹp.

---

# 03. Con đường mực thấm trên bản đồ

*Bản đồ sống · Khám phá địa lý*

### Khoảnh khắc trải nghiệm

Người đọc chuyển sang bản đồ.

Trước mắt là một tấm địa đồ màu giấy cũ. Đường bờ biển xanh xám. Núi hiện lên bằng những nét nâu loãng.

Từ Ra-am-se, một đầu nét mực màu đất son bắt đầu tiến về phía trước. Nó để lại phía sau một đường đi hơi đậm ở giữa, nhạt ở hai mép, như ngòi bút đang chạm vào giấy hút nước.

Khi dừng ở một địa điểm, đầu nét mực nở thành một chấm tròn nhỏ. Bên cạnh chấm ấy xuất hiện hình ba mái lều bé xíu.

Những đoạn đã đi qua có màu mực khô. Đoạn đang đi còn đậm. Phía trước chỉ là những nét chấm mảnh.

Nếu người đọc đổi giả thuyết về tuyến đường, bản đồ giữ lại các điểm chung và cho thấy đường đi khác nhau ở đâu.

### Vì sao hấp dẫn

Người đọc có cảm giác đang cùng đoàn người vượt qua một miền đất thật sự rộng lớn. Những tên địa danh khó nhớ bắt đầu có quan hệ không gian với nhau.

Hình thức bản đồ khảo cứu, nét bút và ký hiệu trại tạo cảm giác phù hợp với một cuốn sách lịch sử có minh họa.

### Cách làm

`MapView.svelte` đã sử dụng `line-gradient`, `line-progress` và tính vị trí bằng `along()`. Có thể mở rộng trực tiếp.

- Vẽ tuyến hiện tại bằng ba lớp đường đồng tâm với độ rộng và độ mờ khác nhau.
- Thêm đầu nét mực bằng một lớp `circle`.
- Dùng biểu tượng SVG nhỏ cho trại dừng chân.
- Cập nhật vị trí theo tiến độ đã có, giới hạn tần suất cập nhật trên điện thoại.
- Khi chuyển giả thuyết, giữ chú giải rõ ràng về tính giả định của tuyến đường.
- Không tải thêm bản đồ nền hoặc ảnh vệ tinh.

**Tệp chính:** `src/lib/features/stage/MapView.svelte`, `RoutePicker.svelte`, `src/lib/engine/journey.svelte.ts`.

**Thư viện thêm:** Không, 0 KB. Mã và biểu tượng mới khoảng 3–6 KB.

**Độ khó:** S–M.

**Rủi ro:** Hiệu ứng màu nước dễ làm mờ thông tin địa lý. Cần giữ độ tương phản của tên địa danh và phân biệt rõ tuyến giả thuyết với những vị trí được xác định chắc chắn hơn.

---

# 04. Trụ mây ban ngày, trụ lửa ban đêm

*Bản đồ sống · Ánh sáng · Nhịp thời gian*

### Khoảnh khắc trải nghiệm

Trong hành trình qua đồng vắng, trên bản đồ có một trụ mây nhỏ màu trắng ngà ở đầu đoàn người.

Đến đoạn kể về ban đêm, màu giấy chuyển dần sang xanh xám. Các đường núi lùi vào bóng tối. Từ trong trụ mây, một vệt vàng ấm hiện lên.

Một vòng sáng rất nhẹ trải xuống nền đất, đủ để thấy con đường và vài mái lều.

Khi mở lại khung tranh, người đọc nhận ra ngay trụ lửa ấy. Vẫn sắc vàng đó, vẫn dáng nghiêng đó, nhưng giờ nó chiếm gần cả chiều cao bầu trời.

Bản đồ và tranh trở thành hai góc nhìn của cùng một sự kiện.

### Vì sao hấp dẫn

Một biểu tượng có thể kết nối những chương rất dài, giúp người đọc cảm nhận sự liên tục của hành trình.

Ánh sáng được dùng để dẫn mắt và biểu đạt nội dung của bản văn. Không cần tạo hình nhân cách hóa sự hiện diện của Đức Chúa Trời.

### Cách làm

- Tận dụng `pillarFire`, thuộc tính `cloud` và `time: "night"` trong dữ liệu cảnh.
- Tạo hai biểu tượng SVG dành riêng cho tỷ lệ bản đồ.
- Dùng cùng bảng màu với `Sketch.svelte`.
- Bổ sung cấu hình thời điểm và biểu tượng dẫn đường cho những sự kiện phù hợp.
- Chuyển bảng màu bản đồ bằng nội suy một số thuộc tính `paint`, giữ nguyên độ rõ của nhãn.
- Chỉ bật hiệu ứng tại các đoạn Kinh Thánh có cơ sở nội dung tương ứng.

**Tệp chính:** `src/lib/features/stage/MapView.svelte`, `Stage.svelte`, `src/lib/scene/prims.ts`, `content/books/Exod/scenes.json`.

**Thư viện thêm:** Không, 0 KB. Mã và biểu tượng khoảng 3–5 KB.

**Độ khó:** M.

**Rủi ro:** Chuyển sáng tối liên tục gây mỏi mắt. Không thay đổi giao diện đọc chữ theo cảnh. Chỉ thay đổi màu trong bản đồ và tranh, với tần suất thấp.

---

# 05. Mi-ri-am và nhịp trống bên bờ biển

*Nhân vật · Chuyển động có nhịp · Niềm vui*

### Khoảnh khắc trải nghiệm

Sau sự căng thẳng của cuộc vượt biển, trang sách mở sang một buổi sáng đầy ánh nắng.

Mi-ri-am đứng ở tiền cảnh, tay nâng chiếc trống cơm. Phía sau là những người phụ nữ trong áo màu đất nung, xanh ô-liu và vàng nghệ.

Bà nghiêng người một chút, đặt chân sang bên, nâng trống. Một người phía sau tiếp bước. Rồi người tiếp theo.

Vạt áo mở ra như một cánh hoa màu nước.

Ở phía xa, mặt biển đã trở lại yên bình.

Cả cảnh diễn ra trong một chuỗi chuyển động ngắn. Sau đó, tranh dừng ở tư thế đẹp nhất, như một trang minh họa được đóng khung.

### Vì sao hấp dẫn

Kinh Thánh có cả nỗi đau, sự kinh ngạc và niềm vui. Đây là cơ hội để ứng dụng biểu đạt niềm vui bằng ngôn ngữ cơ thể.

Các chuyển động mang tinh thần của một đoàn người đang ca ngợi sau khi được giải cứu. Không cần hiệu ứng sân khấu, pháo giấy hay vũ đạo hiện đại.

### Cách làm

- Tận dụng cảnh `song` đã có nhiều nhân vật.
- Dùng bộ xương SVG đơn giản từ ý tưởng 01.
- Thiết kế thủ công 4–6 tư thế chính cho Mi-ri-am.
- Các nhân vật phía sau thực hiện chuyển động lệch nhau khoảng 150–300 ms.
- Dùng Web Animations API hoặc hàm nội suy tư thế.
- `IntersectionObserver` kích hoạt một lần khi cảnh hiện rõ. Kết thúc ở một tư thế tĩnh.
- Nếu có âm thanh, tiếng trống chỉ xuất hiện khi người dùng đã chủ động bật âm thanh.

**Tệp chính:** `content/books/Exod/scenes.json`, `src/lib/scene/prims.ts`, `Sketch.svelte`, `motion.ts`.

**Thư viện thêm:** Không, 0 KB. Khoảng 4–8 KB nếu đã có bộ nhân vật của ý tưởng 01.

**Độ khó:** M.

**Rủi ro:** Biểu cảm và nhịp múa rất dễ trở nên hài hước ngoài ý muốn. Cần duyệt chuyển động ở tốc độ thật, đặc biệt trên màn hình nhỏ.

---

# 06. Lắng nghe miền đất ấy

*Âm thanh môi trường · Đọc sâu · Cá nhân hóa*

### Khoảnh khắc trải nghiệm

Bên dưới khung tranh có một biểu tượng chiếc tai nhỏ với dòng chữ **Nghe không gian**.

Người đọc chạm vào.

Ở cảnh Môi-se nằm trong rương sậy, họ nghe tiếng nước vỗ nhẹ vào bờ, tiếng sậy cọ nhau, đâu đó một tiếng chim xa.

Đến đồng vắng, âm thanh thưa đi. Chỉ còn tiếng gió lướt qua những khoảng đất trống và tiếng vải lều khẽ động.

Tại Ma-ra, tiếng nước xuất hiện trở lại.

Khi đọc về bụi gai, người dùng nghe tiếng lửa rất nhỏ giữa một không gian gần như im lặng.

### Vì sao hấp dẫn

Âm thanh tạo chiều sâu cho bức tranh mà không cần thêm chi tiết thị giác. Nó đặc biệt hữu ích khi người đọc muốn dành mười phút yên tĩnh cho một đoạn Kinh Thánh.

Không nhạc nền ép cảm xúc. Không lồng tiếng Đức Chúa Trời. Không mô phỏng tiếng kêu đau đớn trong những cảnh tai vạ.

### Cách làm

- Web Audio API với 3–5 lớp âm thanh môi trường có thể tái sử dụng.
- Các lớp đầu tiên gồm gió, nước, bờ sậy, lửa và không gian trại.
- Dùng `GainNode` để chuyển âm lượng nhẹ nhàng giữa các cảnh.
- Tải tệp âm thanh sau khi người dùng bật tính năng.
- Lưu lựa chọn âm lượng cục bộ.
- Tạm dừng khi ứng dụng bị ẩn. Không tự phát khi người dùng mở trang.
- Có nút tắt luôn nhìn thấy trong vùng điều khiển.

**Tệp chính:** `src/lib/features/stage/Stage.svelte`, `src/lib/app/settings.svelte.ts`, `content/books/Exod/scenes.json`.

**Tệp đề xuất thêm:** `src/lib/audio/ambience.ts`, `static/audio/ambience/`.

**Thư viện thêm:** Không, 0 KB. Mã khoảng 3–5 KB. Âm thanh nén khoảng 100–300 KB mỗi môi trường, tải theo nhu cầu.

**Độ khó:** M.

**Rủi ro:** Âm thanh lặp dễ gây khó chịu, tiêu hao dữ liệu và ảnh hưởng người đang nghe nội dung khác. Cần nguồn âm thanh có quyền sử dụng rõ ràng và thử nghiệm riêng trên Safari di động.

---

# 07. Một giọt màu dẫn sang trang mới

*Chuyển cảnh · Mỹ thuật màu nước*

### Khoảnh khắc trải nghiệm

Người đọc đi từ cảnh nước sông Nin sang cảnh chiếc rương sậy.

Một vệt xanh ở góc tranh cũ thấm rộng ra trên nền giấy. Nét mực của cảnh cũ nhạt dần. Từ trong chính mảng xanh ấy, những cọng sậy của cảnh mới hiện lên.

Ở một đoạn khác, màu vàng của sa mạc trở thành màu vàng của đồng lúa.

Khi bước từ đêm Vượt Qua sang hành trình ra đi, bóng tối quanh khung cửa dần hòa vào bầu trời sao phía trên đoàn người.

Không có cảm giác màn hình vừa thay ảnh. Cứ như họa sĩ vừa nhúng cọ vào nước và vẽ tiếp.

### Vì sao hấp dẫn

Một chuyển cảnh có chất liệu riêng sẽ khiến ứng dụng dễ nhận diện ngay cả khi từng bức tranh vẫn còn đơn giản.

Ý tưởng cũng giúp giảm cảm giác đứt đoạn khi thay sự kiện, đặc biệt trong những chương có nhiều cảnh ngắn.

### Cách làm

- Tạo 3–4 hình mặt nạ SVG có mép loang được vẽ sẵn.
- Dùng `clipPath`, `mask` và `opacity` trên hai lớp tranh cũ, mới trong khoảng 350–600 ms.
- Chọn điểm bắt đầu loang theo vật thể hoặc màu chủ đạo của cảnh.
- Trong thời gian chuyển, tắt hạt và rung nét của tranh cũ.
- Thiết bị yếu dùng chuyển mờ đơn giản.
- Nếu người dùng cuộn liên tục qua nhiều sự kiện, hủy hiệu ứng đang chạy và hiển thị ngay cảnh đích.

**Tệp chính:** `src/lib/features/stage/Stage.svelte`, `src/lib/scene/Sketch.svelte`.

**Tệp đề xuất thêm:** `src/lib/scene/WatercolorTransition.svelte`.

**Thư viện thêm:** Không, 0 KB. Mặt nạ và mã khoảng 3–7 KB.

**Độ khó:** S–M.

**Rủi ro:** Mặt nạ SVG phức tạp có thể gây giật khi phải vẽ hai tranh cùng lúc. Tránh bộ lọc nhiễu động thời gian thực trên toàn màn hình.

---

# 08. Buổi sáng có ma-na

*Chi tiết sống · Quan sát · Cuộn trang*

### Khoảnh khắc trải nghiệm

Người đọc đến Xuất Ê-díp-tô Ký 16.

Khung tranh ban đầu chỉ có những mái lều còn chìm trong màu xanh sớm mai. Trên mặt đất phủ một lớp sương mỏng.

Khi cuộn đến đoạn sương tan, lớp màu trắng sữa rút dần. Dưới đó lộ ra những hạt nhỏ li ti, rải thành từng cụm không đều trên nền đất.

Một người cúi xuống, đưa tay nhặt một ít. Một người khác đặt chiếc giỏ xuống bên cạnh.

Ánh sáng dần ấm lên.

Ở cuối cảnh, một khoảng đất gần lều đã được nhặt sạch, trong khi những hạt trắng vẫn còn ở phía xa.

### Vì sao hấp dẫn

Sức hút nằm ở việc phát hiện ra điều vừa được đọc. Người dùng có thể nhìn thấy sự thay đổi của một chi tiết rất nhỏ thay vì chỉ xem một bức tranh toàn cảnh.

Cảnh này cũng tạo nhịp nghỉ sau những sự kiện dữ dội như tai vạ và vượt biển.

### Cách làm

- Tận dụng hình `manna` và các `person` trong cảnh `manna`.
- Tạo lớp sương bằng gradient SVG có độ mờ thay đổi.
- Chia hạt thành 4–6 cụm hình tĩnh, dùng cùng hạt giống ngẫu nhiên để bố cục không thay đổi khi cuộn.
- Từng cụm giảm độ mờ khi bàn tay nhân vật tiến đến.
- Tái sử dụng hiệu ứng lấp lánh sát đất ở mật độ rất thấp.
- Không tạo tương tác chạm để thu thập ma-na.

**Tệp chính:** `content/books/Exod/scenes.json`, `src/lib/scene/prims.ts`, `Sketch.svelte`, `emitters.ts`, `Particles.svelte`.

**Thư viện thêm:** Không, 0 KB. Mã và hình khoảng 2–5 KB.

**Độ khó:** S–M.

**Rủi ro:** Hạt trắng dễ bị hiểu thành tuyết rơi hoặc vật phẩm trong trò chơi. Cần nhấn mạnh lớp sương tan và các hạt nằm trên mặt đất.

---

# 09. Ranh giới của bóng tối

*Ánh sáng · Kể chuyện bằng bố cục · Khoảnh khắc lớn*

### Khoảnh khắc trải nghiệm

Trong cảnh tai vạ tối tăm, bức tranh ban đầu có cùng một đường chân trời chạy từ trái sang phải.

Bên trái là những cột đền và mái nhà Ai Cập. Bên phải là nơi dân Y-sơ-ra-ên sinh sống.

Khi người đọc đi tiếp, một mảng màu chàm sẫm bắt đầu ngấm xuống từ mép trên bên trái. Hình dáng các cột đá mờ dần. Cửa sổ biến mất. Những con đường chìm vào màu mực.

Đến giữa tranh, bóng tối dừng lại.

Phía bên phải, ánh sáng vẫn phủ trên mái nhà. Một bóng người đang đứng cạnh cửa. Một chiếc bình đất nung vẫn còn bắt nắng.

Trong cùng một khung hình là hai thế giới hoàn toàn khác nhau.

### Vì sao hấp dẫn

Đây là một khoảnh khắc mạnh về thị giác dù gần như không cần nhân vật chuyển động.

Người đọc cảm nhận nội dung qua sự vắng đi của ánh sáng. Không cần thêm những hình ảnh kinh dị hoặc âm thanh gây giật mình.

### Cách làm

- Tận dụng cảnh tai vạ tối tăm đã có trong `scenes.json`.
- Nhóm các vật thể theo khu vực bên trái và bên phải.
- Dùng SVG `linearGradient` cùng mặt nạ có biên loang.
- Nội suy độ bão hòa, độ mờ và màu mực của vùng tối.
- Giữ vùng sáng ổn định để tạo tương phản.
- Không sử dụng chớp sáng hoặc thay đổi độ sáng toàn giao diện.

**Tệp chính:** `content/books/Exod/scenes.json`, `src/lib/scene/Sketch.svelte`, `motion.ts`.

**Thư viện thêm:** Không, 0 KB. Khoảng 2–4 KB.

**Độ khó:** S.

**Rủi ro:** Nếu vùng tối đặc quá, người dùng có thể nghĩ tranh chưa tải xong. Nên giữ vài đường viền kiến trúc rất mờ và chú thích sự kiện rõ ràng.

---

# 10. Núi Si-na-i hiện ra trong mây

*Chiều sâu · Không gian · Khoảnh khắc lớn*

### Khoảnh khắc trải nghiệm

Ở đầu đoạn đọc, người dùng chỉ thấy chân núi và những mái lều nhỏ.

Khi cuộn xuống, góc nhìn trong tranh từ từ nâng lên. Những mái lều lùi xuống dưới khung hình. Các lớp đá hiện ra, lớp gần có nét mực rõ, lớp xa nhạt dần trong sương.

Đám mây dày cuộn ngang sườn núi.

Một đường sáng mảnh lóe lên bên trong mây rồi tắt. Đỉnh núi chỉ vừa đủ hiện hình, sau đó lại chìm trong màu xám tím.

Phía dưới, cả đoàn người chỉ còn là những chấm mực nhỏ.

Cuối cùng, mọi chuyển động dừng lại.

### Vì sao hấp dẫn

Cảm giác về độ cao và quy mô có thể truyền đạt sự uy nghiêm rất tốt. Một ngọn núi chiếm gần hết khung tranh sẽ khiến người đọc cảm nhận sự nhỏ bé của những người đứng dưới chân núi.

Sự che khuất của mây cũng giúp giữ lại khoảng trống tưởng tượng cho người đọc.

### Cách làm

- Tách cảnh `sinai` thành bốn lớp SVG gồm nền trời, núi, mây và tiền cảnh.
- Dịch chuyển nhẹ từng lớp với tốc độ khác nhau theo tiến độ đọc.
- Dùng `viewBox` hoặc `transform` trên nhóm hình để tạo cảm giác ngước nhìn.
- Tận dụng `cloud`, `mountain`, `lightning`, `flame` hiện có.
- Tia sáng chỉ hiện trong phạm vi đám mây, cường độ thấp, không nhấp nháy liên tục.
- Chỉ dùng hiệu ứng chiều sâu trên cảnh có chủ đích.

**Tệp chính:** `content/books/Exod/scenes.json`, `src/lib/scene/Sketch.svelte`, `prims.ts`, `motion.ts`.

**Thư viện thêm:** Không, 0 KB. Mã và lớp tranh khoảng 4–8 KB.

**Độ khó:** M.

**Rủi ro:** Chuyển động camera có thể gây chóng mặt. Cần giới hạn biên độ, giữ đường chân trời ổn định và có chế độ tĩnh hoàn chỉnh.

---

# 11. Dải lụa đánh dấu hành trình

*Cá nhân hóa · Tiến trình đọc · Trở lại ứng dụng*

### Khoảnh khắc trải nghiệm

Một người đọc dừng lại ở Xuất Ê-díp-tô Ký 14:21 vào buổi tối.

Sáng hôm sau, khi mở ứng dụng, họ thấy một dải lụa màu đất son thò ra từ mép tấm tranh đang đọc dở.

Trên tấm tranh là hình hai vách biển còn mở. Bên dưới có dòng chữ:

> **Bạn đang ở bên bờ Biển Đỏ**  
> Xuất Ê-díp-tô Ký 14:21  
> Đọc tiếp từ đây

Dọc cạnh dưới tấm tranh là một đường mực mảnh. Trên đó có những hình nhỏ ghi nhớ các chặng đã đi qua — một chiếc rương sậy, một bụi gai, một cánh cửa, một trụ lửa.

Chạm vào bụi gai, người đọc có thể trở lại đoạn Môi-se được kêu gọi.

Người dùng cũng có thể chọn màu dải lụa của mình, chẳng hạn xanh ô-liu, đỏ gạch hoặc xanh chàm.

### Vì sao hấp dẫn

Tiến trình đọc trở thành một ký ức bằng hình ảnh. Những biểu tượng nhỏ giúp người đọc nhớ mình đã đi qua câu chuyện nào.

Không cần điểm thưởng, huy hiệu hay số ngày liên tiếp. Người quay lại sau một tháng vẫn gặp đúng trang sách đang chờ mình.

### Cách làm

- Tận dụng `lastRead`, `savedEvent`, `anchorOf` và dữ liệu chương, câu trong `persist.ts`.
- Phát triển tấm tranh đọc tiếp ngay trên trang chủ hiện có.
- Sinh biểu tượng thu nhỏ từ các hình trong `prims.ts`.
- Lưu thêm màu dải lụa và danh sách sự kiện thực sự đã ghé qua nếu muốn thể hiện lịch sử đọc.
- Phân biệt rõ vị trí đọc gần nhất với những đoạn đã đọc xong. Việc nhảy đến chương cuối không đồng nghĩa đã đọc toàn bộ sách.
- Tất cả dữ liệu cá nhân có thể lưu cục bộ trong giai đoạn demo.

**Tệp chính:** `src/routes/+page.svelte`, `src/lib/engine/persist.ts`, `marks.svelte.ts`, `src/lib/scene/prims.ts`.

**Tệp đề xuất thêm:** `src/lib/features/library/JourneyBookmark.svelte`.

**Thư viện thêm:** Không, 0 KB. Mã và biểu tượng khoảng 4–8 KB.

**Độ khó:** S–M.

**Rủi ro:** Hiển thị sai câu đọc gần nhất sẽ làm mất lòng tin. Cần kiểm tra trường hợp dữ liệu cũ, sách chưa có tranh và người đọc mở trực tiếp một liên kết đến câu khác.

---

# 12. Trang chủ — Một thế giới đang thức giấc

*Trang chủ · Ấn tượng đầu tiên · Khám phá sách*

### Khoảnh khắc trải nghiệm

Người dùng mở **Hành Trình Kinh Thánh** lần đầu.

Trên nền giấy kem là tên ứng dụng bằng nét chữ trang trọng. Ngay dưới tựa sách, một dải phong cảnh màu nước trải ngang trang.

Phía trái là dòng sông và những bụi sậy. Xa hơn là vùng đồng vắng. Những ngọn núi màu tím nhạt nối nhau tới tận chân trời. Bên phải là một cánh đồng lúa vàng.

Một đàn chim nhỏ bay qua khoảng trời trống. Ở xa, một người chăn chiên dẫn đàn chiên đi qua triền đồi. Một cánh buồm nhỏ nhích trên mặt nước.

Khi người dùng cuộn xuống phần chọn sách, mỗi tấm tranh chỉ thức dậy đúng một lần.

- **Xuất Ê-díp-tô Ký:** Một khe sáng mở giữa hai vách biển.
- **Ru-tơ:** Một làn gió chạy qua đồng lúa.
- **Giô-na:** Chiếc thuyền nghiêng nhẹ trên sóng.
- **Các sách Phúc Âm:** Mặt hồ phản chiếu ánh bình minh, một con thuyền nhỏ ngoài xa.

Khi người đọc rời mắt khỏi tấm tranh, nó lại trở thành một trang sách tĩnh.

### Vì sao hấp dẫn

Ngay từ lần truy cập đầu tiên, người dùng có thể hiểu ứng dụng mang đến trải nghiệm gì mà không cần đọc một đoạn giới thiệu dài.

Các tấm tranh có cùng ngôn ngữ màu nước nhưng sở hữu những chuyển động riêng, tạo cảm giác muốn khám phá từng quyển sách.

### Cách làm

- Trang chủ hiện đã sử dụng `Sketch` và có các hành trình nổi bật. Có thể phát triển trực tiếp từ đây.
- Tạo một panorama SVG nhẹ cho vùng đầu trang, sử dụng lại hình núi, mặt nước, chim, cừu và nhân vật.
- Dùng `IntersectionObserver` để kích hoạt chuyển động ở từng tấm tranh.
- Chỉ cho phép tối đa một hoặc hai tranh hoạt động cùng lúc.
- Những hình chưa xuất hiện trong vùng nhìn chỉ hiển thị bản tĩnh hoặc tải sau.
- Bản điện thoại dùng một bố cục phong cảnh riêng để tránh thu nhỏ nhân vật quá mức.
- Với người quay lại, ưu tiên tấm tranh đọc tiếp từ ý tưởng 11.

**Tệp chính:** `src/routes/+page.svelte`, `src/lib/features/library/LibraryBrowser.svelte`, `src/lib/scene/Sketch.svelte`, `prims.ts`.

**Tệp đề xuất thêm:** `src/lib/features/library/LivingLandscape.svelte`.

**Thư viện thêm:** Không, 0 KB. Mã và phong cảnh mới khoảng 8–18 KB.

**Độ khó:** M–L.

**Rủi ro:** Trang chủ trở nên nặng hoặc quá nhiều thứ chuyển động cùng lúc. Cần ưu tiên thời gian hiển thị tựa sách và nút đọc tiếp. Phong cảnh là phần bổ sung, không được làm chậm đường vào nội dung.

---

# Bảng tổng hợp 12 ý tưởng

| # | Ý tưởng | Sức hút thị giác | Độ khó | Khả năng tái sử dụng |
|---|---|---|---|---|
| 01 | Những bước chân trên trang giấy | ★★★★★ | M | Rất cao |
| 02 | Biển mở ra dưới ngón tay | ★★★★★ | M | Cao |
| 03 | Con đường mực thấm trên bản đồ | ★★★★☆ | S–M | Rất cao |
| 04 | Trụ mây ban ngày, trụ lửa ban đêm | ★★★★☆ | M | Vừa |
| 05 | Mi-ri-am và nhịp trống bên bờ biển | ★★★★☆ | M | Cao |
| 06 | Lắng nghe miền đất ấy | ★★★★☆ | M | Rất cao |
| 07 | Một giọt màu dẫn sang trang mới | ★★★★☆ | S–M | Rất cao |
| 08 | Buổi sáng có ma-na | ★★★★☆ | S–M | Vừa |
| 09 | Ranh giới của bóng tối | ★★★★☆ | S | Vừa |
| 10 | Núi Si-na-i hiện ra trong mây | ★★★★★ | M | Cao |
| 11 | Dải lụa đánh dấu hành trình | ★★★★☆ | S–M | Rất cao |
| 12 | Một thế giới đang thức giấc | ★★★★★ | M–L | Cao |

*Đánh giá trên là nhận định thiết kế để lựa chọn thử nghiệm, chưa phải kết quả kiểm thử người dùng.*

---

# Ba ý tưởng đáng làm demo nhất

Tôi chọn ba ý tưởng đại diện cho ba điều cần kiểm chứng sớm nhất của sản phẩm.

| Ưu tiên | Demo | Câu hỏi cần trả lời |
|---|---|---|
| **1** | **Biển mở ra dưới ngón tay** | Hoạt hình theo lời đọc có tạo được một khoảnh khắc đáng nhớ? |
| **2** | **Những bước chân trên trang giấy** | Nhân vật bằng code có đủ sức sống và sự trang nghiêm để trở thành phong cách riêng? |
| **3** | **Con đường mực thấm trên bản đồ** | Bản đồ có thể trở thành một phần hấp dẫn của câu chuyện? |

Cả ba đều có thể thử nghiệm ngay trong Xuất Ê-díp-tô Ký và kết nối thành một trải nghiệm liên tục.

## Demo 1 — Biển mở ra dưới ngón tay

**Đây là demo tôi muốn cho chủ sản phẩm xem đầu tiên.**

### Phạm vi

Chỉ làm một cảnh `red-sea`, tập trung vào Xuất Ê-díp-tô Ký 14:19–22.

- Một bầu trời đêm màu nước.
- Môi-se giơ gậy.
- Hai vách nước nhiều lớp.
- Con đường đất khô mở dần.
- Đoàn người bước vào khoảng trống.
- Một lượng nhỏ bọt nước và sương.

### Phác thảo diễn biến

```text
     Trước biển          Biển bắt đầu rẽ       Đường giữa biển

   ░░░░ ☾ ░░░░           ░░░░ ☾ ░░░░           ░░░░ ☾ ░░░░

   ≈≈≈≈≈≈≈≈≈≈≈           ≈≈≈≈╲ ╱≈≈≈≈           ███╲   ╱███
   ≈≈≈≈≈≈≈≈≈≈≈           ≈≈≈≈ │ ≈≈≈≈           ███ │·│ ███
   ≈≈≈≈≈≈≈≈≈≈≈           ≈≈≈╱   ╲≈≈≈           ██  ···  ██
       ♙ ♙ ♙                ♙ ♙ ♙              █  ♙ ♙ ♙  █
         ♙                    ♙                    ♙

       0–25%                25–65%                65–100%
```

### Điều cần kiểm chứng

- Người xem có tự nhiên cuộn chậm lại để quan sát?
- Khi ngừng cuộn giữa chừng, bức tranh có còn đẹp?
- Hai vách biển có đủ chiều sâu và cảm giác hùng vĩ?
- Người dùng có tiếp tục đọc chữ hay bị tranh thu hút quá lâu?
- Khi tắt hoạt hình, tranh tĩnh có truyền đạt đầy đủ sự kiện?

### Vì sao ưu tiên đầu tiên

Cảnh đã có phần lớn vật thể cần thiết. Khoản đầu tư chính nằm ở việc điều chỉnh nhịp chuyển động và chất liệu màu nước.

Nếu thành công, cơ chế chia tiến độ thành nhiều nhịp có thể dùng tiếp cho núi Si-na-i, tai vạ tối tăm, nước chảy từ hòn đá và nhiều sự kiện khác.

---

## Demo 2 — Một gia đình rời Ai Cập

*Thử nghiệm nhân vật của ý tưởng 01.*

### Phạm vi

Chỉ cần một đoạn đường dài bằng chiều ngang bức tranh, dưới ánh sáng trụ lửa.

Bốn nhân vật chính:

1. Người đàn ông chống gậy.
2. Người mẹ mang theo hành lý.
3. Một đứa trẻ có bước chân ngắn hơn.
4. Một con chiên đi phía sau.

Mỗi nhân vật có dáng đi và nhịp riêng.

### Chi tiết đáng đầu tư

Khi bước qua một mô đất nhỏ, người lớn chỉ nhấc chân cao hơn một chút. Đứa trẻ phải bước nhanh hai bước để theo kịp.

Đến cuối đoạn đường, cả gia đình dừng lại dưới ánh trụ lửa. Bóng người đổ dài trên cát.

Đây là chi tiết nhỏ có khả năng khiến người xem cảm thấy đoàn người trong Kinh Thánh thật gần gũi.

### Điều cần kiểm chứng

- Dáng người có tự nhiên khi chỉ cao khoảng 30–60 pixel?
- Bàn chân có trượt trên đất?
- Có nhận ra sự khác nhau giữa người lớn và trẻ nhỏ chỉ qua chuyển động?
- Nhân vật có hòa vào chất liệu màu nước?
- Bốn nhân vật cùng hoạt động có còn mượt trên điện thoại tầm trung?

### Vì sao ưu tiên thứ hai

Một bộ chuyển động nhân vật tốt có giá trị cho toàn bộ ứng dụng. Từ cùng một nền tảng, có thể phát triển người chăn chiên, người gieo giống, người đánh cá, người mót lúa, đoàn lữ hành và những người đang quỳ cầu nguyện.

Đây là khoản đầu tư có khả năng tạo ra phong cách riêng lâu dài nhất.

---

## Demo 3 — Theo đoàn người trên bản đồ màu nước

*Thử nghiệm bản đồ của ý tưởng 03.*

### Phạm vi

Dùng một đoạn hành trình có sẵn trong dữ liệu Xuất Ê-díp-tô Ký.

- Đường đã đi bằng mực nâu khô.
- Đường hiện tại bằng mực đất son.
- Đầu nét mực chuyển động.
- Biểu tượng trại tại điểm dừng.
- Các tuyến giả thuyết được thể hiện rõ.
- Chuyển qua lại giữa tranh và bản đồ tại cùng một vị trí hành trình.

### Khoảnh khắc cần tạo được

Người đọc vừa xem gia đình rời Ai Cập trong demo 2. Họ chạm vào bản đồ.

Từ một nhóm người nhỏ trên nền cát, góc nhìn mở rộng thành cả vùng đất. Họ nhận ra đoàn người vừa rời thành phố nào, đang đi về hướng nào và phía trước là biển.

Khi chuyển lại tranh, họ gặp cảnh biển mở ra của demo 1.

### Điều cần kiểm chứng

- Người dùng có dễ hiểu vị trí hiện tại hơn?
- Đường mực có đẹp mà vẫn đọc rõ địa danh?
- Bản đồ và tranh có mang cảm giác thuộc cùng một cuốn sách?
- Khi đổi giả thuyết tuyến đường, người dùng có hiểu đây là cách phục dựng địa lý?

### Vì sao ưu tiên thứ ba

Bản đồ là khả năng đã có sẵn và có tiềm năng tạo khác biệt lớn. Về kỹ thuật, demo này tận dụng nhiều thành phần hiện hữu và ít phụ thuộc vào việc sản xuất thêm tranh.

---

# Đề xuất kiến trúc chung cho các demo

Không cần đưa một thư viện hoạt hình lớn vào dự án ngay từ đầu. Tôi đề xuất mở rộng hệ thống dữ liệu cảnh hiện có bằng một lớp điều phối chuyển động nhỏ.

## 1. Cho từng vật thể một khoảng thời gian xuất hiện

Ví dụ minh họa cấu trúc dữ liệu mới, chưa phải schema hiện tại:

```json
{
  "k": "waveWall",
  "x": 150,
  "y": 302,
  "p": {
    "h": 232,
    "w": 240
  },
  "from": {
    "x": 50
  },
  "motion": {
    "start": 0.25,
    "end": 0.65,
    "ease": "inOut"
  }
}
```

Khi tiến độ cảnh chạy từ 0 đến 1, vách nước chỉ chuyển động trong khoảng 25–65%. Đoàn người có thể bắt đầu đi từ 65% trở đi.

Các cảnh cũ không khai báo `motion` vẫn hoạt động theo cơ chế hiện tại.

## 2. Tách chuyển động kể chuyện khỏi chuyển động môi trường

| Loại chuyển động | Ví dụ | Nguồn điều khiển |
|---|---|---|
| Theo câu chuyện | Biển mở, người bước đi, sương tan | Tiến độ đọc |
| Theo môi trường | Mây trôi, lửa lay, áo bay | Đồng hồ hoạt hình khi tranh đang hiện |
| Chuyển cảnh | Mực loang, tranh đổi | Thay đổi sự kiện |
| Điểm nhấn một lần | Mi-ri-am nâng trống, đàn chim bay | Khi cảnh đi vào vùng nhìn |

Cách tách này giúp người đọc dừng tay để xem một trạng thái của câu chuyện mà vẫn cảm nhận được gió và ánh sáng xung quanh.

## 3. Đặt ngân sách hiệu năng ngay từ đầu

Đây là các mục tiêu đề xuất cho bản demo, cần đo trên thiết bị thật.

| Hạng mục | Mục tiêu |
|---|---|
| Tốc độ trên điện thoại tầm trung | Hướng đến 60 FPS, duy trì tối thiểu khoảng 30 FPS khi cảnh phức tạp |
| Nhân vật có khớp chuyển động | Tối đa 4 ở tiền cảnh |
| Lớp chiều sâu chính | 3–5 lớp |
| Hạt trang trí | Tắt ở cấu hình thấp, giới hạn riêng cho từng cảnh ở cấu hình cao |
| Tranh hoạt động ngoài vùng nhìn | 0 |
| Thư viện hoạt hình mới cho ba demo | 0 KB |
| Tăng dung lượng JavaScript và hình vẽ của ba demo | Mục tiêu dưới 35 KB sau nén |
| Khi bật `prefers-reduced-motion` | Không còn hoạt hình, kể cả hoạt hình theo cuộn |
| Diện tích chữ Kinh Thánh bị che | 0% |

Cấu hình `low` hiện tại đã tắt hạt và rung nét. Khi triển khai, cần bổ sung một cơ chế kiểm soát giảm chuyển động xuyên suốt để cả nội suy theo cuộn, CSS animation, hiệu ứng chuyển cảnh và camera bản đồ đều tuân thủ lựa chọn của người dùng.

---

# Lời kết

Nếu chỉ được chọn một đoạn trải nghiệm dài khoảng một phút để giới thiệu **Hành Trình Kinh Thánh**, tôi sẽ chọn hành trình từ lúc dân Y-sơ-ra-ên rời Ai Cập đến khi họ bước giữa hai vách biển.

Một gia đình nhỏ bước đi dưới ánh trụ lửa.

Một đường mực màu đất son kéo dài trên bản đồ.

Một ngọn gió nổi lên.

Biển mở ra.

Và rồi, khi đoàn người đã đi vào giữa hai vách nước, mọi chuyển động lớn dừng lại. Người đọc có một khoảng yên tĩnh để trở về với lời Kinh Thánh.

**Điều đáng nhớ nhất sẽ là cảm giác mình vừa đi qua một đoạn đường cùng những con người trong trang sách.**