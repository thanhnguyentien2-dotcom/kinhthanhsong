# Đề xuất Xưởng Ý Tưởng Sáng Tạo — Hành Trình Kinh Thánh

> **Kim chỉ nam thiết kế:** Lấy tinh thần **Màu nước** ([mau-nuoc.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/styles/mau-nuoc.html)) làm ngôn ngữ thị giác chủ đạo — giấy cotton ấm, màu loang dịu, nét mực nâu có nhịp thở — để mọi chuyển động giống như *một cuốn sách tranh vẽ tay đang sống dậy trước mắt người đọc*, thay vì hiệu ứng trò chơi. Mọi ý tưởng dưới đây đều giữ trọn 4 nguyên tắc: **không che chữ Kinh Thánh**, **tắt hẳn khi `prefers-reduced-motion`**, **mượt trên điện thoại tầm trung** (tôn trọng mức cấu hình trong [quality.svelte.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/quality.svelte.ts)), và **giữ trọn sự trang nghiêm**.

---

## 12 ý tưởng sáng tạo

### Ý 1. Nhịp bước theo dòng cuộn *(Hoạt hình gắn với cuộn trang · Nhân vật)*

1. **Tên:** Nhịp bước theo dòng cuộn (Scroll-Scrubbed Watercolor Scenes)
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc cuộn đến sự kiện **Vượt Biển Đỏ** (`red-sea` trong [scenes.json](file:///Users/thanh/Work/kinh-thanh-song/content/books/Exod/scenes.json)), bức tranh màu nước đặt ngay đầu sự kiện không đứng yên ở khung cuối mà diễn ra theo đúng nhịp ngón tay cuộn: khi tấm tranh vừa ló lên từ mép dưới, hai tường nước (`waveWall`) còn sát nhau và Môi-se hạ tay; càng cuộn vào giữa màn hình, Môi-se từ từ giơ cao cây gậy, hai bức tường nước rẽ sang hai bên, đoàn người phía sau nhấp nhô bước vào con đường đất khô. Tương tự, ở **Ru-tơ mót lúa** (`ru-gleaning` trong [scenes.json](file:///Users/thanh/Work/kinh-thanh-song/content/books/Ruth/scenes.json)), khi cuộn qua đoạn Ru-tơ vào đồng ruộng Bô-ô, dáng người Ru-tơ cúi xuống nhặt từng gié lúa rồi đứng thẳng ôm bó lúa mạch, những người gặt đi trước bước chậm về phía cuối đồng. Người dùng cuộn chậm thì cảnh mở chậm; cuộn ngược lên thì thời gian lùi lại tự nhiên.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Trả lời trực diện cảm hứng "nhân vật chuyển động khi cuộn trang" bằng cảm giác vật lý tức thì: người đọc thấy mình đang *cùng bước* vào câu chuyện chứ không chỉ lướt văn bản tĩnh. Vẫn trang nghiêm vì chuyển động là cử chỉ có nghĩa trong Kinh Thánh (giơ gậy, cúi mót lúa, quỳ trước bụi gai) với tiết tấu khoan thai như sách pop-up mỹ thuật, không nhảy nhót hoạt hình.
4. **Cách làm:**
   - **Công nghệ:** Khai thác trực tiếp cơ chế `from` + `place(it, rest)` đã có sẵn trong [motion.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/motion.ts) (hiện [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) đang render `<Sketch>` với `t` mặc định `= 1`, chưa nối tiến độ cuộn!). Mở rộng thêm 1–2 nhóm `<g class="limb">` (cánh tay cầm gậy, thân cúi/ngẩng, tà áo khẽ đung đưa) trong [prims.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/prims.ts) chỉ xoay bằng GPU `transform: rotate(...)` theo tiến độ `t ∈ [0, 1]`.
   - Điều khiển tiến độ bằng **CSS Scroll-Driven Animations** (`animation-timeline: view()`) cho biến `--p` ở trình duyệt hỗ trợ, kèm fallback nhẹ bằng `IntersectionObserver` + `requestAnimationFrame` trong [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) (chỉ theo dõi duy nhất 1–2 tấm `.plate` đang nằm trong khung nhìn).
   - **Thư viện thêm:** `0 KB` (dùng chuẩn trình duyệt + kiến trúc sẵn có).
   - **File chính:** [motion.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/motion.ts), [prims.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/prims.ts), [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Không gắn bộ lọc SVG `feTurbulence`/`feDisplacementMap` lên các nhóm đang biến đổi mỗi khung hình (giữ nguyên nguyên tắc tránh re-rasterize đã áp dụng trong [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte)), kẻo tụt khung hình trên máy Android tầm trung. Khi `prefers-reduced-motion: reduce`, khóa cứng `t = 1`.

---

### Ý 2. Lữ khách trên sợi chỉ hành trình *(Nhân vật · Hoạt hình gắn với cuộn trang)*

1. **Tên:** Lữ khách trên sợi chỉ hành trình
2. **Người dùng thấy gì, làm gì:**
   Thay vì chấm tròn lửa tĩnh (`span.here`) trên sợi chỉ dọc ở [Thread.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/journey/Thread.svelte) (máy tính) hoặc thanh thước ngang mảnh trên điện thoại, người đọc thấy một hình bóng mực siêu nhỏ (~18–22 px) mang đặc trưng của từng sách: ở *Xuất Ê-díp-tô Ký* là dáng người cầm gậy lữ hành, ở *Ru-tơ* là bóng người ôm bó lúa, ở sách Phúc âm là con thuyền nhỏ hoặc người bước đi trên đường. Khi người dùng kéo cuộn xuống đọc tiếp, hình bóng nhẹ nhàng sải bước dọc theo sợi chỉ; khi dừng cuộn để đọc Kinh Thánh, hình bóng lập tức dừng chân đứng yên tĩnh lặng, không gây xao nhãng thị giác.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Tạo sự đồng hành ấm áp, có hồn ở rìa trang mà tuyệt đối không chạm vào cột chữ Kinh Thánh. Dáng bóng vẽ bằng mực nâu giản ước như dấu ấn triện cổ điển, chỉ động khi tay người dùng cuộn nên không bao giờ cướp sự chú ý khỏi Lời Chúa.
4. **Cách làm:**
   - **Công nghệ:** Sprite SVG 4 khung tư thế bước đi kết hợp CSS `steps(4)` (hoặc nâng cấp sang **Rive** `@rive-app/canvas` ~40 KB gzip + file `.riv` ~10 KB nếu về sau muốn nhiều biểu cảm mượt hơn; nhưng với quy mô 18–22 px, SVG inline + CSS `steps()` chỉ tốn `~2 KB` và sắc nét trên mọi màn hình). Truyền tín hiệu "đang cuộn" (debounce 180 ms) từ [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) qua [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte) xuống [Thread.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/journey/Thread.svelte).
   - **Thư viện thêm:** `0 KB` (bản SVG/CSS) hoặc `~40 KB gzip` (nếu chọn Rive).
   - **File chính:** [Thread.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/journey/Thread.svelte), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `S`.
   - **Rủi ro:** Trên thanh `.flat` (điện thoại, cao 14 px), không gian dọc rất hẹp nên cần giữ hình bóng cực gọn hoặc chỉ hiển thị dấu chân/mũi tên lữ hành tối giản, tránh bị cắt đầu. Tắt hoàn toàn nhịp bước khi `prefers-reduced-motion: reduce`.

---

### Ý 3. Sân khấu cao trào 3 tầng chiều sâu & hạt màu nước *(Khoảnh khắc "wow" ở cảnh lớn)*

1. **Tên:** Sân khấu cao trào 3 tầng chiều sâu
2. **Người dùng thấy gì, làm gì:**
   Với 3–5 đại cảnh trọng tâm của mỗi sách (như *Bụi gai cháy*, *Vượt Biển Đỏ*, *Núi Si-na-i*, *Bánh Ma-na*), tấm tranh mở đầu sự kiện có chiều sâu 3 lớp rõ rệt khi cuộn qua: lớp trời & sao/mây trôi chậm nhất, lớp núi/tường sóng ở giữa, và lớp nhân vật tiền cảnh nhích nhẹ tạo cảm giác không gian mở rộng như tranh tầng giấy. Ngay trong tấm tranh của sự kiện đang đọc, một lớp hạt WebGL2 tinh tế (tàn lửa bụi gai bay lên, bọt sóng Biển Đỏ lất phất, hạt ma-na lấp lánh sát đất) hiện lên rất nhẹ. Khi người dùng bấm mở lớn trong [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte), cảnh chạy một nhịp đạo diễn 2,5 giây: gió nổi → ánh sáng trụ lửa bừng lên → tường nước mở rộng kèm lớp bọt nước dày hơn.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Biến những biến cố lớn nhất của Kinh Thánh thành khoảnh khắc lắng đọng, choáng ngợp đúng tầm vóc kinh điển — như lần đầu mở một trang tranh gấp đôi trong sách nghệ thuật. Dùng tiết chế (chỉ vài cảnh cao trào/sách) giúp tạo nhịp điệu trầm – bổng thay vì làm mọi trang đều ồn ào.
4. **Cách làm:**
   - **Công nghệ:** Phân tầng tự động theo loại hình/tọa độ `y` (trời / trung cảnh / tiền cảnh) trong [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte), áp dịch chuyển parallax `±6 px đến ±14 px` bằng CSS Scroll-Driven Animations (`transform: translateY()`). Tái sử dụng [Particles.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Particles.svelte) và [emitters.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/emitters.ts) ngay trong `.plate` đang `current` của [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) với trần hạt nhẹ (`max = 250`, tự tắt khi `quality.level === 'low'`). Nếu cần kịch bản đạo diễn đa nhịp phức tạp hơn ở bản mở rộng, có thể cân nhắc `gsap` (~23 KB gzip) nhưng bản đầu không cần.
   - **Thư viện thêm:** `0 KB` (dùng lại WebGL2 shader tự cân tải có sẵn).
   - **File chính:** [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte), [Particles.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Particles.svelte), [emitters.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/emitters.ts), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte), [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Mở nhiều WebGL context cùng lúc dễ vượt giới hạn trên iOS/Android (~8–16 context). Giải pháp bắt buộc: chỉ mount `<Particles>` cho **duy nhất 1** tấm tranh `seg.ei === current` và hủy ngay khi cuộn đi hoặc khi mở lightbox [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte).

---

### Ý 4. Đoàn lữ hành & ánh trụ lửa trên bản đồ màu nước *(Bản đồ sống)*

1. **Tên:** Đoàn lữ hành & ánh trụ lửa trên bản đồ màu nước
2. **Người dùng thấy gì, làm gì:**
   Trên bản đồ [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte) (cả khung nhỏ bên lề lẫn khung lớn), bản đồ không còn là nền địa lý khô cứng:
   - Khi chuyển sang sự kiện ban đêm (`time: "night"` như *Trụ lửa* hay *Vượt Biển Đỏ*), bảng màu bản đồ êm ái dịu sang sắc xanh chàm – đèn dầu, và điểm vị trí hiện tại phát quầng sáng ấm áp của trụ lửa soi xuống vùng biển xung quanh.
   - Khi di chuyển giữa hai địa danh (ví dụ từ *Bết-lê-hem* sang *Mô-áp* của gia đình Ê-li-mê-léc hay từ *Ê-tham* tới *Biển Đỏ*), đầu tuyến không chỉ là một chấm tròn mà là biểu tượng màu nước nhỏ xoay theo hướng đi (bóng mây dẫn đường + vài chấm đoàn người nối đuôi, hoặc cánh buồm trên biển Ga-li-lê), để lại phía sau vệt đường "thấm mực" mềm dần trên nền giấy bản đồ.
   - Tại các sự kiện trên nước (*Vượt Biển Đỏ*, *Sông Giô-đanh*), những vòng gợn sóng đồng tâm rất mảnh khẽ lan ra quanh điểm vượt.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Gắn kết hoàn hảo giữa "không gian địa lý thật" và "thời gian câu chuyện" (ngày/đêm, đất liền/biển cả). Người đọc nhìn thoáng sang lề là cảm nhận ngay bầu không khí của biến cố — như xem tấm hải đồ cổ được vẽ bằng màu nước và soi dưới ánh nến.
4. **Cách làm:**
   - **Công nghệ:** MapLibre GL layers (`circle-blur` tạo quầng sáng trụ lửa / bóng mây, `line-gradient` theo `journey.legT`, `symbol` layer với icon SVG nạp qua `map.addImage()` và góc xoay `icon-rotate` tính bằng `@turf/bearing`). Phối hợp `scene.time` với `mapPalette()` trong `src/lib/app/theme.ts` để chuyển sắc ngày/đêm mượt bằng nội suy màu (300 ms).
   - **Thư viện thêm:** `@turf/bearing` (`~1.5 KB` gzip; repo đã có sẵn `@turf/along` và `@turf/length`).
   - **File chính:** [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte), [theme.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/app/theme.ts), [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Cập nhật `setPaintProperty` liên tục mỗi khung hình cho sóng lan có thể gây tốn GPU trên máy yếu; cần khóa nhịp tối đa 20–30 fps cho hiệu ứng sóng và tắt hẳn vòng lan + giữ biểu tượng tĩnh khi `prefers-reduced-motion` hoặc `compact === true` trên máy cấu hình thấp.

---

### Ý 5. Vẽ tay tuyến giả thuyết & thước đo chặng đường *(Bản đồ sống)*

1. **Tên:** Vẽ tay tuyến giả thuyết & cảm nhận cự ly thật
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc mở *Xuất Ê-díp-tô Ký* và đổi giả thuyết hành trình (ví dụ từ *Nam Si-na-i* sang *A-ra-bi*) qua bộ chọn tuyến, thay vì đường cũ biến mất và đường mới hiện đột ngột: tuyến cũ nhạt dần thành nét bút chì mờ để đối chiếu, còn tuyến mới được "vẽ mực" nối tiếp từ Ai Cập dọc qua bán đảo tới núi Hô-rếp trong ~1,2 giây. Góc bản đồ hiện một dòng ghi chú nhỏ kiểu sổ tay thám hiểm: *"Chặng này ~42 km · khoảng 2 ngày đi bộ"* (tính tự động theo tuyến đang chọn), giúp người đọc thực sự hình dung sự gian nan của cuộc hành trình trong đồng vắng.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Biến tính năng học thuật (nhiều giả thuyết địa lý Kinh Thánh) từ khô khan thành trải nghiệm trực quan, khơi gợi tò mò lành mạnh và lòng trân trọng lịch sử.
4. **Cách làm:**
   - **Công nghệ:** MapLibre `line-gradient` chạy tiến độ `0 → 1` qua `requestAnimationFrame` kết hợp `map.fitBounds` / `easeTo` có thời lượng ngắn (`duration: 900`, giảm về `0` khi `prefers-reduced-motion`). Cự ly tính sẵn bằng `@turf/length` (đã có trong [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte)) quy đổi ra ngày bộ hành ước lượng (ví dụ ~20 km/ngày cho đoàn dân).
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte), [RoutePicker.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/RoutePicker.svelte), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `S`.
   - **Rủi ro:** Người dùng bấm đổi giả thuyết liên tục có thể làm rAF chồng nhau; cần hủy animation token cũ ngay khi `journey.hypothesis` đổi. Cần ghi rõ *"ước tính"* cho số ngày đi bộ để tránh hiểu nhầm là số liệu chính văn.

---

### Ý 6. Vệt màu nước chuyển hồi & hơi thở ngày – đêm *(Chuyển cảnh)*

1. **Tên:** Vệt màu nước chuyển hồi & chuyển sắc ngày – đêm
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc cuộn qua ranh giới giữa hai hồi (ví dụ từ hồi *Tại Mô-áp* đầy tang tóc sang *Trở về Bết-lê-hem* mùa gặt lúa mạch, hoặc từ cảnh ban ngày sang *Đêm Vượt Qua*), một vệt màu nước mỏng ở mép trên khung lề và viền đầu chương tự chuyển sắc êm ái — từ xanh chàm đêm sang vàng đất son bình minh hoặc màu xanh lúa non — như một nét cọ ướt vừa loang nhẹ vào mép giấy. Riêng **nền trắng kem của cột chữ Kinh Thánh giữ nguyên tuyệt đối** để đảm bảo độ tương phản đọc lâu không mỏi mắt. Khi người dùng bấm phóng to một tấm tranh từ dòng văn bản sang [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte), tấm tranh mở rộng mượt mà từ đúng vị trí cũ thay vì bật hộp thoại đột ngột.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Tạo cảm giác "đang sang chương mới của một cuốn sách quý" rất tinh tế ở tầng cảm xúc tiềm thức, hòa quyện tuyệt đối với hệ màu nước ([mau-nuoc.html](file:///Users/thanh/Work/kinh-thanh-song/docs/redesign/styles/mau-nuoc.html)) mà không bao giờ gây chói mắt hay làm rối chữ.
4. **Cách làm:**
   - **Công nghệ:** CSS `@property` cho biến màu (`--wash-tint`) kết hợp `transition: 700ms ease` trên lớp trang trí viền/lề; **View Transitions API** (`document.startViewTransition`) với `view-transition-name` cho tấm `.plate` khi mở/đóng `Sheet` trong [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte) (progressive enhancement — trình duyệt chưa hỗ trợ thì rơi về fade có sẵn).
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte), [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `S`.
   - **Rủi ro:** Phải kiểm thử kỹ ở cả chế độ Sáng và Tối (`data-theme="dark"`) để vệt màu không làm mờ chữ phụ ở lề. Khi `prefers-reduced-motion: reduce`, bỏ qua `startViewTransition` và đặt thời gian chuyển màu về `0s`.

---

### Ý 7. Âm cảnh thầm lặng theo từng sự kiện *(Âm thanh môi trường)*

1. **Tên:** Âm cảnh thầm lặng (Sacred Ambient Soundscape)
2. **Người dùng thấy gì, làm gì:**
   Trên thanh đầu trang (`masthead`) có một nút loa mảnh, **tắt mặc định** để tôn trọng sự yên tĩnh. Khi người đọc chủ động bật lên trong lúc đọc *Bụi gai cháy*, một lớp âm thanh rất êm vang lên: gió khô vùng núi Hô-rếp và tiếng lửa cháy lách tách dịu nhẹ ở phía xa. Khi cuộn sang *Vượt Biển Đỏ*, âm cảnh crossfade mượt trong 2,5 giây thành tiếng gió đêm và tiếng nước biển dội trầm ấm; sang *Ru-tơ mót lúa* là tiếng gió rì rào qua đồng lúa mạch cùng vài tiếng chim đồng thưa thớt. Nếu người dùng chuyển tab, khóa màn hình, hoặc mở âm thanh khác, âm cảnh tự hạ âm lượng mượt rồi tạm dừng.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Mở thêm chiều sâu thính giác khiến việc đọc Kinh Thánh trở thành một không gian tĩnh tâm thực thụ. Hoàn toàn trang nghiêm vì chỉ dùng âm thanh thiên nhiên tối giản, âm lượng nền dịu (không nhạc nền sướt mướt, không hiệu ứng "ting/bụp" kiểu game) và 100% do người đọc chủ động bật.
4. **Cách làm:**
   - **Công nghệ:** **Web Audio API** thuần — xây dựng bộ tổng hợp âm thanh thiên nhiên (filtered pink/brown noise + LFO chậm) tạo ngay tiếng gió đồng vắng, sóng biển, mưa/mưa đá, lửa cháy mà **không cần tải file âm thanh lớn** và chạy được hoàn toàn offline! Có thể suy tự động lớp âm cảnh từ chính `scene.items` (giống kiến trúc [emitters.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/emitters.ts): thấy `waveWall`/`river` → lớp nước; `flame`/`pillarFire` → lớp lửa; `field`/`birds` → lớp gió đồng; `night` → hạ tần số trầm ấm hơn). Nếu muốn thêm vài tiếng chim/suối tự nhiên, tải lười các clip `.opus` siêu nhỏ (`~25 KB`/clip) chỉ khi người dùng bấm bật loa.
   - **Thư viện thêm:** `0 KB` (Web Audio API chuẩn trình duyệt).
   - **File chính:** Tạo mới `src/lib/engine/ambient.svelte.ts`, nối vào [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte) và `src/lib/features/shell/SettingsMenu.svelte`.
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Chính sách autoplay của trình duyệt di động (iOS Safari) đòi hỏi `AudioContext.resume()` chỉ được gọi trong sự kiện chạm của người dùng — việc để tắt mặc định và bật bằng cú chạm giải quyết triệt để điều này. Cần xử lý `visibilitychange` để không phát ngầm tốn pin, và dừng/tắt hiệu ứng biến thiên khi `prefers-reduced-motion` (hoặc giữ 1 nút tắt riêng độc lập vì người nhạy cảm chuyển động vẫn có thể thích âm thanh tĩnh lặng).

---

### Ý 8. Sổ phác họa nhân vật sống *(Nhân vật)*

1. **Tên:** Sổ phác họa nhân vật sống (Living Watercolor Portraits)
2. **Người dùng thấy gì, làm gì:**
   Ở cột ghi chú bên lề mục *Nhân vật* (hoặc dòng tên nhân vật dưới tiêu đề sự kiện), mỗi tên như **Môi-se**, **Ru-tơ**, **Na-ô-mi**, **Bô-ô** trở thành một liên kết tinh tế. Khi người đọc chạm vào "Ru-tơ", một tấm thẻ giấy màu nước nhỏ trượt ra ngay trong vùng ghi chú lề (hoặc ngăn kéo dưới `Sheet` trên điện thoại — không đè lên chữ Kinh Thánh): hiện chân dung vẽ tay phóng cận của Ru-tơ với nét mực vừa phác lên trong 0,6 giây, mảng màu khăn trùm và áo choàng loang nhẹ ra, cùng cử chỉ khẽ nghiêng đầu/hơi thở rất nhẹ. Bên dưới là đôi dòng giới thiệu nhân vật và dãy chấm nhỏ các sự kiện mà Ru-tơ xuất hiện để người đọc dễ lần theo cả cuộc đời nhân vật trong sách.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Giúp người đọc (đặc biệt người mới đọc Kinh Thánh) không bị lạc giữa hàng chục tên riêng khó nhớ, đồng thời thấy nhân vật Kinh Thánh gần gũi như người thật trong cuốn sổ phác họa của họa sĩ. Không biến nhân vật thành thẻ bài game (không chỉ số, không khung lấp lánh).
4. **Cách làm:**
   - **Công nghệ:** Tái sử dụng trực tiếp hàm vẽ `person()` trong [prims.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/prims.ts) ở chế độ khung nhìn cận cảnh (`Portrait.svelte`), mở rộng trường tùy chọn `look` (màu áo, khăn, râu, vương miện) cho `Character` trong [schema.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/content/schema.ts) để chân dung đồng nhất với nhân vật trong mọi cảnh. Dùng CSS `stroke-dashoffset` + `opacity` cho nét vẽ xuất hiện; tắt hoàn toàn khi `prefers-reduced-motion`.
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** Tạo mới `src/lib/scene/Portrait.svelte`, cập nhật [schema.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/content/schema.ts), [prims.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/prims.ts), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `S`.
   - **Rủi ro:** Nét `PRIMS.person` hiện thiết kế cho cỡ trung bình trong khung `400×300`; khi phóng cận làm chân dung cần tinh chỉnh thêm độ mảnh nét (`--sw`) và vài nét nếp áo/khăn để trông đẹp mắt chứ không bị thô.

---

### Ý 9. Nét tô màu nước & Dấu ruy-băng hành trình riêng *(Cá nhân hóa và tiến trình đọc)*

1. **Tên:** Nét tô màu nước & Dấu ruy-băng hành trình riêng
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc chạm chọn một câu Kinh Thánh đáng nhớ — như Ru-tơ 1:16 *"Nơi nào mẹ đi, con sẽ đi..."* — và bấm tô sáng (`Marks`), thay vì khối màu vàng phẳng bật lên đột ngột, một vệt màu nước vàng nghệ/đất son có mép hơi hữu cơ "quét" êm từ trái sang phải phía sau dòng chữ như nét bút lông thấm giấy (nhưng luôn giữ độ tương phản chữ rất rõ). Ngay lúc đó, trên sợi chỉ hành trình [Thread.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/journey/Thread.svelte) và trên bản đồ [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte), sự kiện chứa câu ấy hiện thêm một dấu chấm son nhỏ như dải ruy-băng kẹp sách. Khi đọc hết một hồi hoặc cả cuốn sách, người đọc có thể mở tờ *"Hành trình đã qua"* để nhìn lại những địa danh mình đã dừng chân cùng các câu Kinh Thánh đã giữ lại, và lưu thành một tấm ảnh bưu thiếp màu nước trang nhã.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Nuôi dưỡng thói quen đọc bền bỉ thông qua cảm giác *sở hữu cuốn Kinh Thánh của riêng mình* (đầy dấu kẹp và nét gạch dưới kỷ niệm) — thay thế hoàn toàn kiểu gamification rẻ tiền (chuỗi ngày streak, điểm thưởng, pháo hoa).
4. **Cách làm:**
   - **Công nghệ:** Mở rộng [marks.svelte.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/marks.svelte.ts) và [persist.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/persist.ts) để lưu thêm danh sách `visited` events trong `localStorage` và tùy chọn 3 màu bút màu nước (vàng nghệ, xanh lam nhạt, đất son nhạt). Hiệu ứng nét tô quét dùng CSS `background-image: linear-gradient(...)` + `background-size` animation (0 JS, tắt khi `prefers-reduced-motion`). Xuất bưu thiếp kỷ niệm bằng SVG → Canvas thuần (0 thư viện ngoài).
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [marks.svelte.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/marks.svelte.ts), [persist.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/persist.ts), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte), [Thread.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/journey/Thread.svelte), [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Phải thử kỹ màu tô sáng trên cả hai nền Sáng và Tối để đảm bảo tỷ lệ tương phản chữ WCAG AA (>= 4.5:1). Dữ liệu lưu cục bộ nên cần thêm nút xuất/nhập JSON đơn giản nếu sau này người dùng đổi máy.

---

### Ý 10. Trang tựa bình minh – đêm sao & những tấm tranh "tỉnh giấc" *(Trang chủ)*

1. **Tên:** Trang tựa theo giờ trong ngày & những tấm tranh "tỉnh giấc"
2. **Người dùng thấy gì, làm gì:**
   Khi mở trang chủ ([+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/routes/+page.svelte)), thay vì vầng sáng tròn tĩnh đơn điệu sau tựa sách, nền trang tựa là một dải phong cảnh màu nước rất thanh thoát thích ứng theo giờ địa phương của máy: sáng sớm và ban ngày là bầu trời xanh nhạt với dải đồi đất son và cánh chim trôi chậm; buổi tối là bầu trời sao xanh chàm dịu với ánh lửa trại ấm áp xa xa. Khi người đọc cuộn xuống hàng tranh các sách (*Xuất Ê-díp-tô Ký*, *Ru-tơ*, *Mác*…), trên máy tính rê chuột vào tấm nào — hoặc trên điện thoại tấm nào vừa lọt vào giữa màn hình — thì riêng tấm đó "tỉnh giấc": các nhân vật bước nhẹ vào khung (`t: 0.65 → 1`), ngọn lửa bụi gai khẽ reo, đồng lúa Ru-tơ lay theo gió, trong khi các tấm xung quanh đứng yên thanh lịch.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Tạo ấn tượng đầu tiên ("first impression") giàu chất thơ ngay giây thứ nhất mở app — giống cảm giác bước vào một thư viện yên tĩnh có cửa sổ nhìn ra bầu trời thật. Việc chỉ đánh thức *từng tấm một* giúp trang chủ sống động mà không loạn mắt.
4. **Cách làm:**
   - **Công nghệ:** Dùng `IntersectionObserver` (`threshold: 0.65`) kết hợp hover/focus trên từng thẻ `.plate` trong [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/routes/+page.svelte) để kích hoạt trạng thái sống động của `<Sketch>` (hiện đang khóa `boilFps={0}` và `t={1}`). Phong cảnh nền trang tựa là 1 SVG màu nước nhẹ (~3 KB) với parallax cuộn cực nhẹ bằng CSS `animation-timeline: scroll()`.
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [+page.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/routes/+page.svelte), [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `S`.
   - **Rủi ro:** Khác biệt giữa HTML prerender và giờ máy khách có thể gây nháy màu lúc hydrate; giải pháp là mặc định prerender khung trung tính nhẹ, sau `onMount` mới fade-in lớp bầu trời theo giờ trong 500 ms. Tắt toàn bộ chuyển động khi `prefers-reduced-motion: reduce`.

---

### Ý 11. Kính lúp họa sĩ: Chạm để thu phóng chi tiết trong tranh lớn *(Khoảnh khắc "wow" ở cảnh lớn)*

1. **Tên:** Kính lúp họa sĩ trong phòng tranh lớn
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc bấm vào tấm tranh của sự kiện *Vượt Biển Đỏ* hay *Lập Đền tạm* để mở lớn trong [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte), họ thấy 2–3 điểm chấm nhỏ màu vàng son khẽ nhịp thở trên những chi tiết giàu ý nghĩa (ví dụ: *Trụ lửa chắn phía sau*, *Gậy Môi-se*, *Bức tường nước*; hoặc ở *Ru-tơ*: *Bó lúa mạch*, *Lưỡi liềm*, *Thành Bết-lê-hem xa xa*). Chạm vào một điểm, khung tranh màu nước nhẹ nhàng thu phóng êm tới chi tiết đó, vùng xung quanh dịu tối lại rất nhẹ, và dòng chú thích bên dưới khung (không che mặt tranh) hiện lời giải thích ngắn cùng câu Kinh Thánh tham chiếu — và nếu chi tiết đó có mô hình 3D Three.js trong phần Chi tiết (`Explain`), hiện luôn nút *"Xem mô hình 3D"* để chuyển liền mạch.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Khuyến khích người đọc dừng lại quan sát kỹ chi tiết Kinh Thánh thay vì lướt nhanh. Giống trải nghiệm xem tranh bảo tàng có hướng dẫn viên thì thầm bên cạnh — vừa có chiều sâu học hỏi, vừa phô diễn vẻ đẹp của các nét vẽ màu nước ở cỡ cận cảnh.
4. **Cách làm:**
   - **Công nghệ:** Tận dụng chính cấu trúc `focus: { x, y, s }` và `Label` đã có sẵn cho `ExplainStep` trong [schema.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/content/schema.ts), bổ sung mảng tùy chọn `spots` cho `Scene`. Khi chọn một `spot`, nội suy `transform: translate(...) scale(...)` bằng CSS transition (`500ms cubic-bezier(...)`) trên khung SVG trong [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte). Có thể kết nối thẳng sang mô hình 3D (`three` đã có sẵn trong `package.json`).
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [schema.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/content/schema.ts), [Stage.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/Stage.svelte), [Explain.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Explain.svelte), các file `content/books/*/scenes.json`.
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Đòi hỏi biên tập thêm dữ liệu `spots` cho các cảnh trọng điểm (nên làm cuốn chiếu từ các cảnh tiêu biểu của *Xuất Ê-díp-tô Ký* và *Ru-tơ*, không bắt buộc có ở mọi cảnh). Phóng to SVG kèm bộ lọc `wc` có thể hơi nặng lúc đang transition — nên giữ nguyên `will-change: transform` trên lớp cha thay vì đổi `viewBox`.

---

### Ý 12. Chế độ Chiêm niệm: Tự hành trình có nhịp thở *(Chuyển cảnh · Hoạt hình gắn với cuộn trang)*

1. **Tên:** Chế độ Chiêm niệm (Storybook Guided Journey)
2. **Người dùng thấy gì, làm gì:**
   Khi người đọc bấm nút **Tự chạy** (hiện có trong cột lề và thanh dưới của [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte)), thay vì máy nhảy sự kiện theo nhịp đều đều khá cơ khí, ứng dụng chuyển sang nhịp kể chuyện có hơi thở: khung chữ lướt êm đến sự kiện tiếp theo, dừng lại 3 giây để bức tranh màu nước vừa hoàn thành nét vẽ & cử chỉ nhân vật (`legT: 0 → 1`) trong lúc bản đồ bên lề trượt mượt tới địa danh mới, rồi nhẹ nhàng trôi qua đoạn Kinh Thánh ở tốc độ đọc thoải mái (`0.5×` – `2×`). Chỉ cần người dùng chạm nhẹ ngón tay hoặc lăn chuột, chế độ tự nhường quyền điều khiển ngay lập tức không giằng co.
3. **Vì sao hấp dẫn và vì sao vẫn trang nghiêm:**
   Biến nút "Tự chạy" sẵn có thành trải nghiệm nghe – nhìn thư thái cho buổi tối tĩnh nguyện hoặc cho người lớn tuổi, nhóm học Kinh Thánh chiếu lên màn hình chung để cùng theo dõi mạch truyện cả một cuốn sách.
4. **Cách làm:**
   - **Công nghệ:** Nâng cấp bộ máy [journey.svelte.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/journey.svelte.ts) với đường cong tốc độ có pha dừng ngắm tranh (`arrive → dwell → glide`), đồng bộ mượt `legT` tới [Sketch.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/Sketch.svelte), [MapView.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/stage/MapView.svelte) và thanh cuộn [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte). Nếu sau này mở rộng thành kịch bản đồng bộ nhiều lớp phức tạp hơn (như kèm giọng đọc), có thể tích hợp `gsap` (~23 KB gzip); ở bản hiện tại rAF + easing thuần là đủ nhẹ và chuẩn xác.
   - **Thư viện thêm:** `0 KB`.
   - **File chính:** [journey.svelte.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/engine/journey.svelte.ts), [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte), [Workspace.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/workspace/Workspace.svelte).
5. **Độ khó & rủi ro:**
   - **Độ khó:** `M`.
   - **Rủi ro:** Xung đột giữa cuộn tự động và đồng bộ ngược từ `onScroll` trong [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) (cần kiểm soát kỹ cờ `programmaticUntil` và lắng nghe `pointerdown`/`wheel` để dừng sạch ngay khi người dùng can thiệp). Khi `prefers-reduced-motion: reduce`, thay cuộn liên tục bằng chuyển thẳng sang từng sự kiện khi bấm kế tiếp.

---

## 3 ý đáng làm bản demo nhất

Để kiểm chứng nhanh sức hút với chủ sản phẩm và người đọc trên cả máy tính lẫn điện thoại tầm trung (ưu tiên thử ngay trên 2 hành trình giàu cảm xúc là **Xuất Ê-díp-tô Ký — Vượt Biển Đỏ / Bụi gai cháy** và **Ru-tơ — Mót lúa**), 3 ý tưởng sau tạo thành bộ demo mạnh nhất vì bổ trợ nhau trên **3 trụ cột: Tranh cuộn · Bản đồ · Cảm xúc âm thanh**, lại gần như **0 KB thư viện nặng**:

1. **Ý 1 — Nhịp bước theo dòng cuộn** *(Ưu tiên số 1)*
   - **Vì sao chọn làm demo:** Đáp ứng trực tiếp nhất ý tưởng gốc của chủ sản phẩm (*"nhân vật animation khi cuộn trang"*), lại chạm ngay vào trải nghiệm cốt lõi mà 100% người dùng thấy trong 5 giây đầu đọc sách. Hạ tầng `from` + `place(it, rest)` trong [motion.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/motion.ts) và [scenes.json](file:///Users/thanh/Work/kinh-thanh-song/content/books/Exod/scenes.json) đã có sẵn một nửa chặng đường — chỉ cần nối tiến độ cuộn từ [Reader.svelte](file:///Users/thanh/Work/kinh-thanh-song/src/lib/features/reader/Reader.svelte) vào `<Sketch>` và thêm cử chỉ tay/thân mượt cho vài cảnh mẫu (`burning-bush`, `red-sea`, `ru-gleaning`) là thấy ngay sự lột xác.

2. **Ý 4 — Đoàn lữ hành & ánh trụ lửa trên bản đồ màu nước** *(Ưu tiên số 2)*
   - **Vì sao chọn làm demo:** Bản đồ hành trình là linh hồn tạo sự khác biệt của *Hành Trình Kinh Thánh*. Khi chuyển từ cảnh ngày (*Bụi gai cháy*) sang cảnh đêm (*Trụ lửa*, *Vượt Biển Đỏ*), việc bản đồ MapLibre tự đổi sắc đèn dầu, tỏa quầng sáng trụ lửa trên mặt nước và có hình bóng đoàn lữ hành trượt theo nét mực loang sẽ nối liền ngôn ngữ **Màu nước** giữa tranh và bản đồ thành một chỉnh thể thống nhất, tạo khoảnh khắc "wow" rõ rệt ngay khi xem demo.

3. **Ý 7 — Âm cảnh thầm lặng theo từng sự kiện** *(Ưu tiên số 3)*
   - **Vì sao chọn làm demo:** Là quân bài tạo bất ngờ cảm xúc lớn nhất mà hầu như chưa ứng dụng đọc Kinh Thánh nào làm tới nơi tới chốn. Nhờ tổng hợp bằng **Web Audio API thuần** (`0 KB` thư viện, chạy offline, suy trực tiếp từ `scene.items` như [emitters.ts](file:///Users/thanh/Work/kinh-thanh-song/src/lib/scene/emitters.ts)), chi phí làm bản mẫu rất thấp nhưng khi bật loa giữa cảnh *Bụi gai cháy* rồi cuộn sang *Vượt Biển Đỏ* và *Ru-tơ mót lúa*, người thử nghiệm lập tức cảm nhận được chiều sâu trang nghiêm, tĩnh tâm và sức sống của ứng dụng. *(Nếu muốn một demo phụ cực nhanh tăng tính "nhân vật" ngay trên thanh cuộn, có thể ghép kèm **Ý 2 — Lữ khách trên sợi chỉ hành trình** vì độ khó chỉ ở mức `S`.)*
