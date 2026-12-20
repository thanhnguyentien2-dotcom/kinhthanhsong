# Claude — quan điểm vòng 1 (viết trước khi đọc ý của agy và codex)

## Chẩn đoán

Ứng dụng có ba loại nội dung: **chữ** (tuyến tính, dài), **tranh** (mỗi sự kiện một tấm), **bản đồ** (không gian, của cả
sách). Bản hiện tại cho mỗi loại một hình chữ nhật cố định trên màn hình: ray trái, cột chữ, bảng phải nền xám có thanh
cuộn riêng. Đó chính là dashboard, dù tô màu giấy. Thứ làm ứng dụng khác mọi app Kinh Thánh, tấm bản đồ, lại bị nhốt
trong ô 240px.

## Nguyên tắc

1. **Mỗi lúc một thứ, trọn vẹn.** Sách có trang, tập bản đồ có tấm; người đọc *lật tới* chúng, không nhìn tất cả cùng lúc.
2. **Thứ gì nằm trong dòng đọc thì là một phần của trang** (không nền riêng, không viền, không cuộn riêng). Thứ gì cần
   thao tác thì *gọi ra* và chiếm trọn màn hình.
3. **Bản đồ kể chuyện ở chỗ câu chuyện di chuyển**: giữa hai sự kiện, không phải bên lề.

## Đề xuất: "Cuốn sách có tờ bản đồ gấp"

- **Trang đọc**: một cột duy nhất. Sự kiện mở bằng tấm tranh rộng bằng cột; dưới tranh một dòng chú thích (đoạn Kinh
  Thánh · nơi chốn · ai có mặt), mỗi chữ bấm được. Trên desktop, lề giấy rộng chứa *chú thích bên lề đi theo đoạn văn*
  (kiểu sách chú giải), không phải bảng cố định.
- **Chặng đường** (mới): khi câu chuyện đổi nơi, giữa hai sự kiện chèn một dải bản đồ nhỏ vẽ đúng đoạn đường vừa đi:
  "Từ Ê-tam đến bờ vịnh Suez". Đây là lúc "lịch sử hiện ra" ngay trong dòng đọc. Sự kiện cùng nơi thì không có dải này.
- **Tập bản đồ** (nâng thành một nơi riêng): tấm bản đồ gấp mở trọn màn hình, cả tuyến đường của sách, mọi điểm dừng,
  thước thời gian theo hồi ở dưới, tự chạy hành trình, chọn giả thuyết tuyến. Bấm một điểm dừng là về đúng trang đó.
- **Thứ duy nhất luôn hiện khi đọc**: một dấu vị trí mảnh (đang ở sự kiện mấy, nơi nào). Thanh công cụ tự lùi khi cuộn.
- **Trang chủ**: bàn đọc, không phải danh sách: tấm "đọc tiếp" lớn có tranh, kệ 5 hành trình, mục lục 66 sách gọn.
- **Mở đầu sách**: trang tựa + bản đồ tổng của hành trình + mục lục theo hồi.

## Câu hỏi tôi muốn ban cố vấn phản biện

- Sợi chỉ bên trái có nên thành *bản đồ dải* (strip map, kiểu bản đồ lộ trình cổ) hay bỏ hẳn?
- Lề phải có chú thích trên desktop có khiến bố cục quay về ba cột không?
- Sách không có tuyến đường (Lê-vi Ký: toàn bộ ở Si-na-i) thì "chặng đường" và "tập bản đồ" biến thành gì?
