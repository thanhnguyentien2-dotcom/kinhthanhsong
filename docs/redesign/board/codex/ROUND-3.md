# Vòng 3 · Đọc ở giữa, tra cứu hai bên

## 1. Chia chiều ngang

Trái là mục lục theo hồi, mở các sự kiện của hồi hiện tại thành hàng cao tối thiểu 44 px, có tên và tham chiếu. Giữa là tranh, số và tựa sự kiện, chương rồi bản văn. Phải đặt tham chiếu trước bản đồ, tiếp đến nơi và mức chắc chắn, tuyến, lời dẫn, nhân vật. Chi tiết có thể ghim thay nội dung bên phải.

Dự toán CSS px cho Xuất 21, TT1925 mặc định, zoom 100%, chưa đo bản dựng. Khoảng trắng gồm hai lề ngoài và các khe đều nhau.

| Màn | Trái | Chữ | Phải | Khoảng trắng | Tranh | Đáy dòng 3 | Số dòng trọn |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1440 × 900 | 220 | 660 | 320 | 4 × 60 | 560 × 420 | 795 | 10 |
| 1440 × 779 | 220 | 660 | 320 | 4 × 60 | 512 × 384 | 759 | 3 |
| 1280 × 800 | 192 | 640 | 288 | 4 × 40 | 512 × 384 | 759 | 4 |
| 1024 × 768 | — | 640 | 288 | 3 × 32 | 480 × 360 | 735 | 3 |

Trước câu đầu cần chiều cao tranh cộng 272 px gồm đầu trang luôn hiện 48 (kể cả chỉ tiến trình 2), lề trên 16, số 20, tựa 56, chương 48, nút Xem tranh 44 và các khoảng cách 40. Ba dòng Literata 18,5 × 1,85 cần 103 px.

Dưới 1160 px gập trái vào tên sách. Dưới 960 px gập phải vào Thêm, trả dải chặng và lời dẫn về dòng đọc. Giữ chữ 600–660 px khi đủ chỗ. Điện thoại giữ vòng 2.

## 2. Khi cuộn

Hai bên đứng yên dưới đầu trang, chỉ cuộn riêng khi tràn. Giữ điểm dò ở 34% vùng đọc, tối đa 320 px. Cùng sự kiện chỉ lưu chương, câu và độ lệch trong câu. Khi tựa mới qua điểm dò ổn định 120 ms, đổi hàng đang đọc và nội dung phải cùng lúc. Khoảng trắng giữ mốc cũ. Không chuyển tiêu điểm. Từ 21 sang 22 giữ nguyên hình Suez, đổi tham chiếu và lời dẫn. Đến 23 thay hình trong khung cao 160 px, không bay camera.

## 3. Tranh và đường đi

Tranh 4:3 nguyên khung cuộn cùng tựa. Khi thấy cột phải, chỉ vẽ chặng một lần bằng SVG tĩnh ở đó. Ghi “Ê-tam → Bờ đông vịnh Suez · phỏng đoán” theo tuyến đã chọn. Lê-vi Ký ghi nơi một lần, không phát tuyến.

## 4. Giữ và sửa trong `src/lib/features/`

- `workspace/Workspace.svelte:161–164,518,658–673` giữ lưới, đồng bộ ngưỡng JS và CSS, hạ đầu trang 64 xuống 48, bỏ thanh đáy. Giữ dữ liệu nơi, người và đoạn ở dòng 352–380. Bỏ mặt nạ mờ dòng 553, chuyển Trước/Sau dòng 383 vào mục lục để khỏi cắt “Đoạn Kinh Thánh”.
- `journey/Thread.svelte:24–47,71–78,92–108` giữ nhóm hồi, phím mũi tên và chỉ ngang, thay 34 chấm bằng hàng.
- `reader/Reader.svelte:413–426,577` giữ Sketch lân cận, bỏ nhãn phủ tranh, đặt Xem tranh bên dưới. Tựa sách và sự kiện dòng 528,632 đang dùng 0,98 và 1,04. Tránh cả mức 0,94 bằng tựa 44/56, cho xuống dòng. Giữ dò cuộn dòng 196–219, sửa dòng 112–121 để phục hồi câu khi đổi bản. Đưa thao tác `reader/VerseBar.svelte:27–38` vào đầu trang khi chọn câu.
- `Workspace.svelte:151–152,208–220,342–349,468` bỏ goto lúc mở, lưu thêm neo câu. Chạm bản đồ mở Stage với Journey riêng cho xem và phát. Ghi riêng “Đang đọc” và “Đang xem”. Giữ đổi tuyến ở `stage/RoutePicker.svelte:25–34`, chia sẻ lựa chọn. Chỉ dùng `stage/MapView.svelte:387–404` khi mở lớn. `stage/Stage.svelte:53–61,91–95` giữ điều kiện Chi tiết, thêm kiểm tra tọa độ cho Bản đồ.

## 5. Lựa chọn

**Bảo vệ** quyền dời chỗ đọc trên hải đồ chỉ bằng “Đọc từ đây”. **Bỏ** dải chặng trùng bản đồ bên phải.

## Tám phép thử

1. **Sửa** — Bốn màn trên thấy trọn tranh 21, ba dòng từ Xuất 14:1, tham chiếu không mờ, tựa không dính dấu.
2. **Giữ** — 390 × 844 thấy ba dòng, cuộn vẫn thấy đầu trang, chữ không bị che.
3. **Sửa** — Chạm bản đồ nhỏ từ 14:21, phát tới 22, đổi tuyến, đóng và tải lại vẫn đúng câu, tuyến mới.
4. **Giữ** — Ghim Suez cho chọn 21 hoặc 22. Đọc từ đây ở 22 tới Xuất 15, Back một lần về 14:21.
5. **Mở rộng** — TT1925 sang KJV, tăng hai cỡ, gập lần lượt hai cột vẫn thấy 14:21.
6. **Thêm** — Cuộn 21 → 22 → 23 rồi ngược lại. Hai bên đúng mốc, hình chỉ đổi khi đổi nơi, chữ không nhảy.
7. **Thêm** — 1280 × 800 dùng ↑↓ rồi Enter đến 22. Tab tới cuối lề phải không cuộn chữ.
8. **Sửa** — Lê-vi có bước ghim được Chi tiết. Xuất 21 ẩn Chi tiết, cả hai tuyến ghi “phỏng đoán” cạnh đích.

Chuyển hai thử nghiệm cũ về “dan so” và “Giăng 3:16” sang bộ hồi quy chung, vẫn bắt buộc khi phát hành.
