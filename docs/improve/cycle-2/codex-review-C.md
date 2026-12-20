## Review chéo lát C — vòng 2

**Commit** `198a173` · Đối chiếu `DECISIONS.md` và phép thử 5 của `DESIGN.md`.

### Phát hiện

| Mức | File:dòng | Kịch bản | Cách sửa |
|---|---|---|---|
| **Lỗi chắc chắn** | `Reader.svelte:109,137,152–155` | Sau khi cuộn bằng code, khóa lấy mẫu 1.500 ms nhưng hẹn lấy mẫu sau 150 ms. Nếu không cuộn thêm, lần lấy mẫu bị bỏ và không được hẹn lại. `at` có thể vẫn là câu của sự kiện trước. | Hẹn lại khi hết `programmaticUntil`, hoặc cập nhật neo đích ngay khi `reveal` thành công. |
| **Lỗi chắc chắn** | `Reader.svelte:157–163,226–242` | Mở `?v=14:21`, sau đó KJV tải xong hoặc người dùng tăng cỡ chữ. `pin` được cuộn tới nhưng không gán cho `at`. `reanchor()` có thể quay về đầu sự kiện, làm mất 14:21. | Gán neo từ `pin` khi xử lý `hit`. Kiểm tra neo thuộc sự kiện hiện tại trước khi dùng lại. |
| **Lỗi chắc chắn** | `PlainBook.svelte:71–94,106–129` | Mở lại sách chữ rồi chuyển chương trong lúc `placeVerse()` đang chạy. Timer 200 ms và các lần đo cũ có thể cuộn chương mới tới số câu của chương cũ. | Hủy tác vụ khi đổi chương và unmount. Kiểm tra token sau mỗi `await`, trước khi cuộn hoặc ghi `at`. |
| **Lỗi chắc chắn** | `PlainBook.svelte:155–164`, `Workspace.svelte:197–211` | `$effect.root()` không lưu hàm dispose. Chuyển sách nhiều lần rồi đổi bản dịch có thể kích hoạt tải lại cho sách đã đóng. Lỗi có từ trước HEAD. | Gọi hàm dispose trong cleanup của `onMount`. |
| **Nghi vấn** | `Reader.svelte:118–128`, `PlainBook.svelte:73–89` | Font tải muộn sau lần đo cuối làm câu lệch khỏi vùng nhìn. Reader có thể dừng ngay sau 50 ms. Tranh có `aspect-ratio` nên rủi ro thấp hơn. | Đo lại khi `document.fonts.ready`, theo dõi thay đổi kích thước trong thời gian khôi phục, dừng khi người dùng chủ động cuộn. |
| **Gợi ý** | `Reader.svelte:161`, `PlainBook.svelte:74,145–150` | Khi bản dịch thiếu câu, đổi trực tiếp thì chặn ở câu cuối, nhưng mở lại sách chữ có thể về đầu chương. | Thống nhất quy tắc chọn câu gần nhất còn tồn tại và thêm test dữ liệu lệch số câu. |

### Các điểm đạt

- **localStorage** tương thích dữ liệu cũ thiếu `c/v`, giữ khóa chương cũ của sách chữ.
- **Hiệu năng** tính neo sau debounce 150/300 ms, không quét toàn chương mỗi frame.
- **Reduce-motion** được tôn trọng khi cuộn. Không thấy `IntersectionObserver` mới hoặc scroll listener thủ công bị rò rỉ.
- **vi1925/KJV** đã đối chiếu 1.189 chương trong repo, không thấy chênh số câu hoặc câu rỗng.
- **`npm test` đạt 25/25**. Chưa kiểm chứng trực tiếp trên trình duyệt.

## Kết luận — CẦN SỬA

Hai lỗi đầu ảnh hưởng trực tiếp phép thử 5. Cần sửa trước khi gộp và kiểm thử lại chuỗi mở `?v=14:21` → đổi KJV → tăng hai cỡ chữ → tải lại trang.