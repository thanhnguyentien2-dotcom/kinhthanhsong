# Xưởng ý tưởng: bản của Sonnet

Nền tảng đã đọc: tranh sự kiện là danh sách `items` (`k`, `x`, `y`, `s`, `loop`, `from`) trong `scenes.json`, vẽ bởi `Sketch.svelte` + `prims.ts` (người có `pose`: stand, staff, raise, kneel, tablets, carry, dance, throw, strike). `motion.ts` có `place()` và `restOf()` để tính vị trí theo tiến độ 0..1. `emitters.ts` suy nguồn hạt từ item (`flame`, `waveWall`, `manna`, `stars`...) cho `Particles.svelte`. Bản đồ là MapLibre trong `MapView.svelte` (đã có `easeTo`, `Journey`, `prefersReducedMotion`). Vì cảnh đã là dữ liệu và đã có "tiến độ", phần lớn ý dưới đây chỉ cần thêm một lớp điều khiển, không cần vẽ lại tranh.

Quy ước chung cho mọi ý: hoạt hình bọc trong một cổng `motionOK()` (đọc `prefers-reduced-motion`), tắt thì hiện tranh tĩnh cuối. Không đặt phần tử động trên vùng chữ Kinh Thánh; mọi thứ nằm trong khung tranh, lề, bản đồ.

---

## 1. Đoàn người đi theo ngón tay cuộn (Vượt Biển Đỏ)

- **Thấy gì:** Ở sự kiện Vượt Biển Đỏ, khung tranh dính (sticky) ở đầu trang. Khi người đọc cuộn qua các câu 21-22, hai bức tường nước `waveWall` từ từ dựng lên và rẽ ra hai bên, nhóm `crowd` bước dần từ bờ trái sang bờ phải, đúng tỉ lệ với đoạn chữ đang đọc. Cuộn ngược thì đoàn lùi lại, nước khép. Đến câu 27-28 (nước đổ lại) tường nước sụp xuống theo nhịp cuộn.
- **Vì sao:** Người đọc điều khiển nhịp kể bằng chính ngón tay, cảm giác "tôi đi cùng dân". Trang nghiêm vì chuyển động chậm, có chủ đích, bám theo lời văn, không có nhạc nền hay điểm số.
- **Cách làm:** CSS `animation-timeline: view()` / `scroll()` cho phần lớn; dự phòng `IntersectionObserver` + biến CSS `--p` (0..1) cho trình duyệt chưa hỗ trợ. Tái dùng `restOf(t)` của `motion.ts`: thay vì `t` chạy theo thời gian, cấp `t` từ `--p`. Thêm trường `scroll: [pStart, pEnd]` vào `from` trong `scenes.json` (schema ở `src/lib/content/schema.ts`). Không cần thư viện. File: `Sketch.svelte`, `motion.ts`, `schema.ts`.
- **Độ khó:** M. Rủi ro: ngắt khung sticky trên điện thoại nhỏ che chữ; phải để tranh cao tối đa ~35% màn hình và cuộn chữ ở dưới.

## 2. Ru-tơ đi mót lúa theo dòng chữ

- **Thấy gì:** Ở sự kiện Ru-tơ mót lúa, một nhân vật nhỏ trong dải tranh mỏng ở lề trang (không phải trên chữ) cúi nhặt từng bông lúa dọc theo luống. Mỗi khi người đọc cuộn qua một câu, nàng nhặt thêm một bó, bó lúa trong `grainBasket` đầy dần. Khi người gặt của Bô-ô xuất hiện trong chữ, một bóng người `carry` đi vào khung từ bên phải.
- **Vì sao:** Biến "chi tiết nhỏ" thành nhịp đọc, thưởng cho việc đọc chậm. Trang nghiêm vì đây là kể lại, không phải trò nhặt điểm: không có số, không có tiếng "ting".
- **Cách làm:** Cùng cơ chế `--p` như ý 1. Thêm tư thế `gather` (kneel + tay xuống) vào `prims.ts`; item `sheaf` có `from: {o:-1}` kèm mốc cuộn. Dữ liệu ở `content/books/Ruth/scenes.json` cảnh `ru-gleaning`. Không thư viện.
- **Độ khó:** S-M. Rủi ro: thêm tư thế mới cần vẽ cho đẹp; thử trước với pose `kneel` có sẵn.

## 3. Cảnh "wow": Nước Biển Đỏ sụp xuống và rẽ ra bằng shader

- **Thấy gì:** Khi chạm vào nút "Xem cảnh" ở Vượt Biển Đỏ, màn hình phủ kín một khoảnh khắc 6 giây: nước biển nghiêng lên thành hai vách, ánh trăng lấp lánh trên mặt, bọt trắng bắn ra. Vừa xong thì mờ về tranh tĩnh.
- **Vì sao:** Một "khoảnh khắc điện ảnh" duy nhất, hiếm nên có giá trị. Trang nghiêm vì dùng bảng màu nước dịu, không rung lắc, không âm thanh bắt buộc.
- **Cách làm:** `three` đã nằm trong dependencies. Một fragment shader nhỏ (sóng sin + noise + nền giấy màu nước), tải lười (`import()` động) chỉ khi mở. ~0 KB thêm vào gói chính. File mới: `src/lib/scene/wow/RedSea.svelte`. Rơi về `Particles.svelte` nếu không có WebGL.
- **Độ khó:** L. Rủi ro: GPU điện thoại tầm trung; phải hạ độ phân giải (devicePixelRatio ≤ 1.5) và dừng khi tab ẩn.

## 4. Bản đồ sống: dấu chân người đi và bụi sa mạc

- **Thấy gì:** Khi bạn chuyển hồi, đường hành trình trên MapLibre được "vẽ" bằng nét cọ màu nước dần dần dài ra, một chấm nhỏ (đoàn người) đi trên đó để lại dấu chân mờ dần. Qua sa mạc có bụi nhẹ, qua biển có gợn sóng. Nhấn vào địa danh, vòng loang như giọt màu rơi trên giấy.
- **Vì sao:** Bản đồ vốn là điểm mạnh; làm nó "thở" giúp cảm giác hành trình. Trang nghiêm vì tiết chế, một chấm một đường.
- **Cách làm:** Đã có `along` + `length` của turf và `Journey`. Dùng `line-gradient` + `line-progress` của MapLibre để nét cọ mọc dần, `line-dasharray` làm dấu chân. Marker là một `Marker` HTML với một SVG nhỏ. Không thêm thư viện. File: `MapView.svelte`, `src/lib/engine/journey.svelte.ts`.
- **Độ khó:** M. Rủi ro: layer đường chạy mỗi khung hình có thể giật; cập nhật theo `requestAnimationFrame` tối đa 30 fps.

## 5. Bản đồ sống 2: bóng mây trôi và sao theo giờ trong ngày

- **Thấy gì:** Bản đồ phủ một lớp bóng mây rất nhạt trôi chậm. Cảnh ban đêm (như `pillar`, `red-sea` có `time: "night"`) làm bản đồ tối dần, hiện sao và trụ lửa là một đốm sáng nhấp nháy ở vị trí đoàn.
- **Vì sao:** Tạo bầu không khí liền mạch giữa tranh và bản đồ; thấy ngay "đây là đêm".
- **Cách làm:** `time` đã có trong scene. Dùng `map.setPaintProperty` đổi độ sáng nền, một layer circle cho đốm lửa với `circle-blur` động. Sao là canvas phủ trên. Không thư viện.
- **Độ khó:** S. Rủi ro: tương phản chữ nhãn trên nền tối; dùng lại `mapPalette`/`isDark` hiện có.

## 6. Nhân vật có "con mắt": dáng đứng đổi theo câu đọc

- **Thấy gì:** Môi-se trong cảnh đứng yên với gậy; khi người đọc đến câu "giơ tay trên biển", dáng chuyển từ `staff` sang `raise` bằng một cái hít thở mềm. Ở bụi gai cháy, Môi-se từ `stand` sang `kneel`. Mỗi lần chuyển như một nhịp cúi chào nhỏ.
- **Vì sao:** Nhân vật "nghe" lời văn, tranh trở thành minh họa sống của đúng câu đang đọc. Trang nghiêm vì chỉ đổi tư thế, không nhảy nhót.
- **Cách làm:** Thêm `poseAt: [{v: 21, pose: 'raise'}]` cho item person. Nội suy tư thế bằng cách đổi `d` của các path trong `prims.ts` (path SVG cùng số điểm có thể morph bằng CSS `d: path()` hoặc `<animate>` SMIL). Đồng bộ qua `IntersectionObserver` trên từng câu (`data-v`). Không thư viện; nếu muốn mượt hơn dùng GSAP (~25 KB gz) nhưng không cần thiết.
- **Độ khó:** M. Rủi ro: các tư thế phải cùng cấu trúc path để morph; có thể chỉ cross-fade hai tư thế cho an toàn.

## 7. Đoàn dân là hạt, không phải người: đám đông bằng canvas

- **Thấy gì:** Cảnh Xuất Hành có hàng trăm bóng người nhỏ màu nước đi thành dòng dài, mỗi bóng nhún khác pha, đằng xa mờ hơn. Thấy được "hai triệu người" mà không cần vẽ từng người.
- **Vì sao:** Quy mô là điều khiến cảnh lớn của Kinh Thánh choáng ngợp. Trang nghiêm vì là hình bóng, không có mặt.
- **Cách làm:** `Particles.svelte` đã có kiến trúc canvas; thêm kiểu hạt `5 = người` (một sprite từ `person` render sẵn thành `OffscreenCanvas`). Hàm `emittersOf` thêm case `crowd` với `p.n`. Mỗi sprite vẽ bằng `drawImage`, 300 sprite vẫn nhẹ. File: `emitters.ts`, `Particles.svelte`.
- **Độ khó:** M. Rủi ro: bộ nhớ sprite; giới hạn n ≤ 200 trên máy yếu, đọc `navigator.hardwareConcurrency`.

## 8. Âm thanh môi trường, mặc định tắt

- **Thấy gì:** Một nút loa nhỏ ở góc. Bật lên: ở Biển Đỏ nghe gió và sóng rì rào rất nhỏ; ở Ru-tơ mót lúa nghe lúa xào xạc và chim; ở bụi gai cháy nghe lửa nổ lách tách. Mỗi cảnh nhẹ nhàng giao nhau (crossfade) khi cuộn sang cảnh khác.
- **Vì sao:** Âm thanh là sức hút mạnh nhất cho cảm giác "ở đó"; mặc định tắt giữ sự trang nghiêm và thân thiện với người đọc nơi công cộng.
- **Cách làm:** Web Audio API: một `AudioContext`, các `GainNode` crossfade. Âm thanh từ file ngắn lặp (OGG 20-40 KB mỗi cái, nên tạo từ nguồn CC0) hoặc tổng hợp noise lọc (gió, lửa) bằng code để 0 KB. Tải lười khi bật lần đầu. Gắn theo `scene.ambience` trong `scenes.json`. File mới: `src/lib/audio/ambience.ts`. Tuân thủ `prefers-reduced-motion` thì không tự bật (vốn đã tắt).
- **Độ khó:** M. Rủi ro: iOS yêu cầu thao tác người dùng trước khi phát; tìm nguồn âm giấy phép sạch.

## 9. Chuyển cảnh kiểu "lật trang màu nước"

- **Thấy gì:** Chuyển từ sự kiện này sang sự kiện sau, màu loang từ cạnh giấy vào như mực thấm, tranh cũ mờ đi trong vòng loang, tranh mới hiện ra. Không nhảy cắt.
- **Vì sao:** Nâng "đổi trang" thành một nhịp nghỉ có cảm xúc; nhất quán với phong cách màu nước đã chọn.
- **Cách làm:** View Transitions API (`document.startViewTransition`) với `::view-transition-new(root)` dùng `mask-image` bằng ảnh nhiễu (SVG `feTurbulence` hoặc PNG mask 8 KB) để có biên loang. Dự phòng: cross-fade thường. Không thư viện. File: tầng điều hướng của route sự kiện, CSS toàn cục.
- **Độ khó:** S-M. Rủi ro: View Transitions chưa phủ hết trình duyệt cũ, nên dự phòng phải thật sự dùng được.

## 10. Cuốn sổ hành trình cá nhân (tiến trình đọc)

- **Thấy gì:** Trang chủ có một "đường đi của bạn": mỗi sự kiện đã đọc là một nét cọ nhỏ trên bản đồ thu nhỏ của sách, đường dần được tô màu đậm. Đọc hết một hồi, một con dấu sáp nhỏ hiện lên. Nhắc nhẹ "Bạn dừng ở: Tiệc Vượt Qua", bấm vào đi tiếp.
- **Vì sao:** Tiến trình trực quan thúc đẩy quay lại mà không ép buộc. Trang nghiêm: là dấu bút, không phải điểm số hay huy hiệu game.
- **Cách làm:** Lưu `localStorage` (hoặc IndexedDB) danh sách `eventId` đã đọc, đánh dấu bằng `IntersectionObserver` khi người đọc cuộn hết sự kiện. Vẽ bằng SVG dùng lại `routes.geojson`. Không thư viện. File mới: `src/lib/app/progress.svelte.ts`.
- **Độ khó:** S-M. Rủi ro: quyền riêng tư và đồng bộ nhiều thiết bị; giai đoạn đầu chỉ lưu cục bộ và nói rõ.

## 11. Trang chủ: một bức tranh dài cuộn ngang qua cả quyển sách

- **Thấy gì:** Trang chủ là một dải tranh màu nước rất dài: Ai Cập (kim tự tháp, sông) rồi Biển Đỏ rồi sa mạc rồi Si-nai. Khi cuộn xuống, dải trượt ngang kiểu parallax nhiều lớp (núi xa chậm, cát gần nhanh), một đốm lửa nhỏ (hoặc trụ mây) đi trước dẫn đường. Chạm vào bất cứ chỗ nào của dải thì vào sự kiện đó.
- **Vì sao:** Cho người mới thấy cả quyển sách như một bức tranh liền mạch trước khi đọc chữ; rất dễ nhớ. Trang nghiêm vì đây là bảng chỉ mục thị giác.
- **Cách làm:** Ghép các cảnh sẵn có (`pyramid`, `river`, `mountain`, `ground`) thành vài lớp, CSS `animation-timeline: scroll()` dịch `translateX` theo từng lớp. Tái dùng `Sketch.svelte` làm các "ô" của dải. Không thư viện. File: route trang chủ, `Sketch.svelte`.
- **Độ khó:** M. Rủi ro: phải chờ vẽ đủ cảnh nối mượt nhau; làm cho một sách (Xuất Hành) trước.

## 12. Khoảnh khắc "wow" thứ hai: Mười tai vạ như một bản hợp xướng

- **Thấy gì:** Ở phần tai vạ, khi qua từng tai vạ, bầu trời đổi: nước chuyển đỏ (sông), ếch nhảy vào ranh giới khung, mưa đá lốp bốp rơi trên viền, cuối cùng là bóng tối trùm kín và chỉ còn một ngọn nến nhỏ. Mỗi lần đổi dùng cùng một động tác mở đầu để người đọc nhận ra nhịp điệu.
- **Vì sao:** Mười lần lặp lại là cấu trúc kể chuyện sẵn có, làm hoạt hình có nhịp đếm. Trang nghiêm vì mỗi tai vạ chỉ là một nét, không quá tay, và tiếng cuối (tai vạ thứ mười) im lặng.
- **Cách làm:** Có sẵn cảnh `plague-*` trong `content/books/Exod/scenes.json` và loop `fall`, `hop`, `buzz`. Thêm bộ điều phối `plagueRhythm.ts` chạy khi cuộn qua tiêu đề từng tai vạ (`IntersectionObserver`). Nền chuyển bằng biến CSS màu. Hạt: `Particles.svelte`, thêm kiểu mưa đá. Không thư viện.
- **Độ khó:** M. Rủi ro: tai vạ thứ mười nhạy cảm (chết con đầu lòng): tuyệt đối giữ tối giản, không hình ảnh gây sợ.

---

## Ba ý đáng làm bản demo nhất

1. **Ý 1: Đoàn người đi theo ngón tay cuộn (Vượt Biển Đỏ).** Trúng đúng gợi ý của chủ sản phẩm (nhân vật chạy khi cuộn), tái dùng được `motion.ts` và dữ liệu cảnh có sẵn, rủi ro thấp, thuyết phục nhất khi so sánh.
2. **Ý 2: Ru-tơ mót lúa theo dòng chữ.** Tông ấm hợp Màu nước, cảnh cảm xúc và dịu, kiểm chứng cùng cơ chế cuộn ở sách thứ hai (Ru-tơ) và chứng minh nó dùng lại được cho mọi sách.
3. **Ý 4: Bản đồ sống với nét cọ vẽ đường hành trình.** Dùng sẵn `Journey` và turf, ít rủi ro, tạo khác biệt thị giác rõ nhất so với bản đồ thông thường; làm gọn trong một buổi.

Thứ tự gợi ý: làm ý 1 trước (hạ tầng `--p`), ý 2 chỉ là thêm dữ liệu, ý 4 song song vì độc lập.
