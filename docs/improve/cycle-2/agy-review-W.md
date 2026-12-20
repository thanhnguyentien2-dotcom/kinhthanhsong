# Review lớp màu nước (`wc` vs `sketch` & `plate-mau-nuoc.png`)

## 1. Chấm điểm `wc` so với `sketch` (1–10)

| Tiêu chí | `sketch` | `wc` | Ghi chú |
|---|---:|---:|---|
| Thu hút | 6.0 | 5.5 | Quầng sáng đêm (`W-redsea-wc-night`) có chiều sâu, nhưng cảnh ngày đục, xám. |
| Dễ nhìn | 8.0 | 5.0 | Hạt giấy dày gây nhiễu; nước tối, mây xỉn làm giảm tách lớp. |
| Trang nghiêm | 6.5 | 6.0 | Ấm hơn về đêm nhưng nền "bẩn" và viền mực cứng kém thanh thoát. |
| Gần bản mẫu | 3.0 | 4.0 | Mới phủ filter hạt/nhòe lên phác cũ; chưa đạt chất gouache trong của `plate-mau-nuoc.png`. |

## 2. Năm vấn đề lớn nhất & cách sửa cụ thể

1. **Vân giấy thô, bẩn như giấy nhám (`W-gen-creation/lev-ordination/mt-baptism-wc-day`)**
   Hai lớp nhiễu chồng (`GRAIN_URI` + hạt trong `#wc`/`#wcbig`) làm trời và đất lấm tấm nâu.
   - `style.ts` (`GRAIN_URI`): `baseFrequency='0.45'`, `numOctaves='2'`; đổi `feColorMatrix` sang `0.55/0.48/0.38`, alpha `0.75 0 0 0 -0.32` (thay `2.1 ... -0.85`).
   - `Sketch.svelte`: `.paper-tooth` `opacity` `0.36`→`0.11` (`.night`: `0.24`→`0.07`); trong `#wc`/`#wcbig`, đổi hạt `baseFrequency="0.4"`, `feComposite` `k1="0.16" k2="0.90"` (thay `0.5/0.76`).

2. **Nước thành khối xanh tối, lem mép và thiếu bọt sóng (`W-redsea-wc-*`, `W-mt-baptism-wc-*`)**
   Chồng `#shade` (`multiply 0.26`) + bản sao `WATER_KINDS` (`multiply 0.32`) làm `waveWall` và `river` sẫm bệt; `#wcbig` (`scale="9"`, `stdDeviation="1.6"`) làm mờ viền như khói.
   - `Sketch.svelte`: giảm `#wcbig` xuống `scale="4.5"`, `stdDeviation="0.8"`; bỏ `path` `multiply` nhân đôi ở `WATER_KINDS`; hạ `#shade` `stop-opacity` xuống `0.12`.
   - `prims.ts` (`waveWall`): thêm lớp **bọt sóng** trắng kem dọc đỉnh (`c:'#f5f2e8', o:0.92`) và chấm bọt đặc (`#fffdf7`); thêm dải sáng ngọc (`#7ec2da, o:0.35`) trong thân sóng; uốn đường sóng cong theo tường nước, hạ `.wc .k-waveWall .ln` `opacity: 0.38`.

3. **Mây trắng hóa xám đục (`W-mt-baptism-wc-day`, `W-gen-creation-wc-day`)**
   `cloud` dính `#shade` tím `multiply`, `k1/k2` kéo tối màu trắng, kèm viền mực đen đậm.
   - `Sketch.svelte`: loại `cloud` (và màu `#fff*`) khỏi `#shade`; đặt `.wc .k-cloud .ln { opacity: 0.2; }`.
   - `prims.ts` (`cloud`): xếp 2–3 cụm wash chồng (đỉnh `#fffaf0 o:0.92`, thân `#f3eee3 o:0.85`, chỉ thêm đáy xám `#cfd8e3 o:0.5` khi `p.storm`), bỏ viền đóng kín.

4. **Trụ lửa mảnh, thiếu tia sáng; nét mực toàn cảnh còn cứng (`W-redsea-wc-*`)**
   Khác bản mẫu rực rỡ, `pillarFire` chỉ là dải cam hẹp có viền đen; `.wc .ln` (`opacity: 0.85`) vẫn giống truyện tranh tô hạt.
   - `prims.ts` (`pillarFire`): 3 lớp wash — vỏ cam `#e87030 (o:0.72)`, thân vàng `#f7c452 (o:0.85)`, lõi trắng `#fff8dc (o:0.96)` — kèm 4–6 quạt **tia sáng** hướng lên (`#ffe9ad, o:0.18`).
   - `Sketch.svelte`: giảm `.wc .ln` xuống `stroke-width: calc(var(--sw) * 0.65); opacity: 0.45;` và `.wc .k-pillarFire .ln { opacity: 0.15; stroke: #ffe4a0; }`.

5. **Thiếu viền giấy xé; dark mode cảnh ngày lộ chấm nền (`W-gen-creation/lev-ordination-wc-night`)**
   Bản mẫu có **viền giấy xé** ôm khung trang trọng; hiện tranh tràn bo góc và `--sky-b-o: 0` lộ lưới chấm nền.
   - `Sketch.svelte`: thêm `#deckle` (`baseFrequency="0.045" numOctaves="3"`, `feDisplacementMap scale="5"`) lên khung `<path fill-rule="evenodd">` kem (`#f7f3e8` ngày / `#201b16` đêm) khoét cách mép `8px`; dark theme đặt `--sky-a-o: 0.48`, `--sky-b-o: 0.22`.

## 3. Kết luận

**Chưa bật màu nước làm mặc định.** Bản `wc` hiện kém sạch và khó đọc hơn `sketch` ở cảnh ban ngày. Giữ `SCENE_STYLE = 'sketch'` cho đến khi sửa xong 5 điểm trên và chụp đối chiếu lại.
