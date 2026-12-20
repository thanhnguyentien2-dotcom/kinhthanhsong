# Chấm chéo phòng thử phong cách đồ họa (agy)

## 1. Bảng điểm (1–10; Chi phí 200+: cao = dễ/rẻ)

| Phong cách | Tác giả | Thu hút | Dễ nhìn | Trang nghiêm | Nhất quán | Chi phí 200+ | Đọc đêm | Tổng |
|---|---|---|---|---|---|---|---|---|
| `hai-do-co` | codex | 9 | 8 | 10 | 9 | 4 | 9 | **49** |
| `toi-gian` | codex | 9 | 9 | 6 | 9 | 9 | 7 | **49** |
| `ky-su` | Sonnet | 5 | 9 | 7 | 9 | 9 | 9 | **48** |
| `mau-nuoc` | agy | 7 | 8 | 7 | 8 | 6 | 7 | **43** |
| `khac-go` | agy | 7 | 6 | 9 | 8 | 5 | 7 | **42** |
| `kinh-mau` | Sonnet | 7 | 6 | 8 | 7 | 6 | 7 | **41** |

## 2. Nhận xét từng phong cách (từ ảnh)

- **`ky-su`:** *Mạnh:* Bản đêm tốt nhất—đảo nét tranh, bản đồ sang mực kem trên `#1A1714`, rất êm mắt. *Yếu:* Tranh thiếu lực hút; trụ mây giống chiếc răng, tường nước sọc phẳng có vạch dọc thừa bên trái.
- **`kinh-mau`:** *Mạnh:* Ra ngay khí chất thánh đường; bản đêm hạ sáng kính dịu mắt, khối đọc tách nền giấy trơn. *Yếu:* Nét chì đen cắt ngang chữ bản đồ (`Ra-ê-mses`, `SI-NA-I`); biểu tượng 24 px nhiều màu bị bết; tranh lặp bố cục thô của `ky-su`.
- **`khac-go`:** *Mạnh:* Đậm chất Kinh Thánh cổ nhờ bảng màu đen–son chu sa–hoàng thổ và ngôn ngữ đồng bộ tranh–bản đồ–biểu tượng. *Yếu:* Gạch chéo dày trên vách nước gây rung mắt (moiré); viền đen kép nặng nề; chữ `Tuyến phía nam` đè nét đỏ; thẻ đêm còn viền ảnh trắng chói.
- **`mau-nuoc`:** *Mạnh:* Ấm áp, gần gũi; khối đọc và bản đồ loang màu nhẹ thoáng mắt. *Yếu:* Tranh làm mờ quá tay nên nhòe/đục, hình người hơi giống truyện thiếu nhi; thẻ đêm viền trắng gắt, số câu xanh lam hơi chìm.
- **`hai-do-co`:** *Mạnh:* Tranh Biển Đỏ hùng tráng, trang nghiêm nhất (góc thấp, áo choàng bay, cột lửa uy nghi); đồng bộ từ hoa gió, bản đồ đến nền đêm nâu ấm. *Yếu:* Chi phí 200+ tranh quá cao (8–12 giờ/tranh); tông quá nâu khiến tường nước giống vách đất, nền ngày `#F6EACF` hơi sẫm.
- **`toi-gian`:** *Mạnh:* Mảng phẳng sắc nét, chiều sâu hút mắt, bản đồ sạch nhất và rất khả thi dựng 200+ tranh. *Yếu:* Xanh ngọc `#10A6AE` và cam rực giống áp phích hơn sách thánh; bản đêm nút xanh bạc hà lạnh, ảnh thu nhỏ chói.

## 3. Đề xuất: Lai `toi-gian` + `hai-do-co`

Hai mẫu dẫn đầu bù khuyết trực tiếp cho nhau:
- **Từ `toi-gian`:** kỹ thuật dựng tranh mảng phẳng–bóng người (bỏ đan bóng/sóng khắc để giữ chi phí 200+ tranh khả thi), bố cục thoáng, bản đồ rõ, biểu tượng mảnh.
- **Từ `hai-do-co`:** bảng màu trầm trang nghiêm, chi tiết hải đồ tiết chế (hoa gió mảnh, hộp nhãn), nền đọc đêm `#1A1714` ấm và màu nhấn đất nung/vàng đồng.

## 4. Cần sửa trước khi triển khai

1. **Hạ bão hòa tranh:** thay xanh ngọc, cam chói bằng chàm sâu (`#23526B`), đất nung (`#903F21`), vàng cát—vừa ra sắc biển vừa trang nghiêm.
2. **Sáng giấy ngày:** dùng nền ngà `#FAF6EE` thay `#F6EACF` hơi sẫm.
3. **Tối ưu ban đêm:** thay nút xanh bạc hà bằng vàng đồng/đất nung dịu; hạ sáng tranh và ảnh thu nhỏ khi đọc đêm (học `kinh-mau`/`ky-su`).
4. **Chỉnh tạo hình & bản đồ:** sửa mảng sáng tam giác cứng sau vai Môi-se trên `toi-gian`; giữ ranh giới đất–biển rõ nhưng pha sắc giấy ấm.
5. **Khóa bộ mẫu:** chốt bảng 6–7 màu, thư viện bóng người và lớp mây/nước phẳng tái dùng trước khi vẽ 34 tranh Xuất Ê-díp-tô Ký.
