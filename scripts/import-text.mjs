// Nhập văn bản Kinh Thánh Bản Truyền Thống 1925 (phạm vi công cộng).
// Nguồn: github.com/thiagobodruk/bible (json/vi_vie.json, 66 sách theo thứ tự chuẩn).
// Kết quả: static/text/<bản dịch>/<OSIS>.json = string[][] (chương → câu).
// Muốn thêm bản dịch khác: viết một hàm chuyển đổi ra cùng định dạng, đặt vào thư mục mới.
import fs from 'node:fs/promises';

const TRANSLATION = 'vi1925';
const SRC = 'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/vi_vie.json';
const canon = JSON.parse(await fs.readFile('content/canon.json', 'utf8'));
const only = process.argv.slice(2); // vd: npm run import:text -- Exod Num

/**
 * Nguồn bị lỗi mã hóa: chữ "ỳ" thành dấu nháy kép ("k\"" thay cho "kỳ", "hu\"nh" thay cho "huỳnh").
 * Tiếng Việt không có âm tiết nào kết thúc bằng "k" hoặc có "u\"n", nên sửa an toàn, không đụng tới
 * dấu nháy thật. Chạy lại phép sửa này mỗi lần nhập để văn bản luôn đúng.
 */
export const repairSource = (v) =>
	v.replace(/(?<![\p{L}])([kK])"(?![\p{L}])/gu, '$1ỳ').replace(/hu"nh/g, 'huỳnh');

const res = await fetch(SRC);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = JSON.parse((await res.text()).replace(/^\uFEFF/, ''));
if (data.length !== 66) throw new Error(`Cần 66 sách, nhận ${data.length}`);

await fs.mkdir(`static/text/${TRANSLATION}`, { recursive: true });
for (const book of canon.books) {
  if (only.length && !only.includes(book.id)) continue;
  const chapters = data[book.index].chapters.map((c) => c.map((v) => repairSource(v.trim())));
  await fs.writeFile(`static/text/${TRANSLATION}/${book.id}.json`, JSON.stringify(chapters));
  console.log(`${book.id}: ${chapters.length} chương`);
}
