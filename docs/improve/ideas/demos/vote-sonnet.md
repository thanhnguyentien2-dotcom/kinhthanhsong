# Phiếu chấm chéo 3 demo hoạt hình (Sonnet)

Cách chạy: `python3 -m http.server`, Chrome DevTools, cuộn tự động 240–300 bước qua từng biến thể, đo thời gian khung hình, xem ảnh chụp. Ở 1440×900 và ở bề rộng tối thiểu 500 px (Chrome không cho thu nhỏ hơn 390 px; cuộn ngang bằng 0 ở cả hai). Mọi biến thể: trung vị khung 16,7 ms, p95 ≤ 18,6 ms, tối đa ≤ 18,7 ms (trừ lần đầu tải bien-re A: một khung 82 ms). Console sạch, chỉ một lỗi 404 (nhiều khả năng favicon) ở bien-re.

## 1. Bảng điểm (1–10; "chi phí" càng cao = càng rẻ để đưa vào app)

| Biến thể | Hấp dẫn | Phục vụ đọc | Trang nghiêm | Khả thi điện thoại | Chi phí đưa vào |
|---|---|---|---|---|---|
| bien-re A (cuộn) | 9 | 6 | 8 | 6 | 6 |
| bien-re B (từng câu) | 9 | 8 | 8 | 7 | 7 |
| ru-to A (cảnh ngang) | 6 | 6 | 7 | 6 | 7 |
| ru-to B (khoảnh khắc lề) | 7 | 9 | 8 | 8 | 8 |
| ban-do A (dải sticky) | 7 | 5 | 7 | 5 | 5 |
| ban-do B (cột phải) | 8 | 8 | 8 | 6 | 6 |

## 2. A hay B

- **bien-re: chọn B.** Tranh đẹp nhất trong ba demo, tường nước và đoàn người rất ấn tượng. B chạy mỗi nhịp 1,5 giây nên không bắt người đọc cuộn đúng tốc độ; A buộc theo thanh cuộn nên cuộn nhanh là lỡ cảnh. Lấy từ A: cuộn ngược thì biển khép lại (tùy chọn).
- **ru-to: chọn B, có thể lai.** Các khoảnh khắc ở lề (chòi, bình nước) yên tĩnh, không che chữ, nội dung hợp câu. A có cảnh quá tĩnh: nhân vật chỉ nhích vài chục px, không thực sự "đi từ trái sang phải", nên không đáng chi phí khung dính. Lấy từ A: đường mặt trời theo tiến độ (B đã có dải mặt trời ở đỉnh trang).
- **ban-do: chọn B trên máy tính, dải gọn trên điện thoại.** Bản đồ cột phải không cắt chữ, thấy cả nét mực lẫn nhãn địa danh. A chiếm gần nửa màn hình 900 px. Trên điện thoại A và B gần như giống hệt nhau (cùng dải dính), nên chỉ cần một mã.

## 3. Lỗi cụ thể

1. bien-re A, cuối trang: số câu 29 bị cắt nửa vòng ở lề trái; ảnh cuối chỉ còn nửa vòng cam.
2. bien-re, máy tính: câu 22 dính sát thanh tiến độ dưới tranh (khoảng cách chưa tới nửa dòng).
3. bien-re, điện thoại: tranh chiếm gần một nửa chiều cao màn hình, vùng đọc còn quá nhỏ.
4. ru-to A, điện thoại: khung dính cao ~42% màn hình; câu đang sáng (11) gần như bị che hết, chỉ lộ hai dòng cuối. Cần chừa chỗ hoặc giảm tranh khi cao màn hình thấp.
5. ru-to A, máy tính: câu đang sáng nằm sát đáy khung, dòng đầu có lúc bị cắt.
6. ru-to B, điện thoại: khoảnh khắc chèn trong khối câu, tạo khoảng trống lớn (trang dài 4628 px so với 2872 px trên máy tính).
7. ban-do A và B, điện thoại: dải bản đồ cắt mất nhãn Ram-se, Su-cốt, Ê-tam, bờ vịnh Suez; chỉ còn "Ê-lim" và "Gô-sen".
8. ban-do: nhãn "Bờ vịnh Suez" chồng lên bờ vịnh; hai tam giác trại chồng nhau tại mỗi điểm.
9. ban-do A: bản đồ bị cắt đáy (nhãn "Vịnh Su-ê", "Vịnh A-ca-ba" bị xén); ở B thì không.
10. ban-do B: chú thích "Chặng 4/7" nói chậm một nhịp so với tiêu đề chặng 5 đang hiện.

## 4. Thứ tự đưa vào app

1. **ru-to B** (khoảnh khắc ở lề). Rẻ nhất, không động đến vùng chữ, dùng được cho mọi chương: chỉ cần thêm một lớp lề trong `src/lib/features/stage` và một bộ SVG nhỏ cho từng câu.
2. **bien-re B** (nhịp theo câu). Hiệu ứng "wow" cao nhất; cần nối tiến độ câu qua `Stage.svelte`, vẽ lớp vách nước và đoàn người trong `src/lib/scene`. Giữ chiều cao tranh trên điện thoại nhỏ hơn.
3. **ban-do B**. Cần dữ liệu tọa độ chặng và quy tắc nhãn; làm sau cùng vì phụ thuộc bản đồ thật của app. Nên dùng tuyến thực (không vẽ tay) khi vào app.
4. Để lại: ru-to A, bien-re A, ban-do A.

Điểm chung cần làm khi đưa vào: đưa nhịp 1,5 giây ra thành hằng số; tôn trọng `prefers-reduced-motion`; đo lại trên điện thoại thật.
