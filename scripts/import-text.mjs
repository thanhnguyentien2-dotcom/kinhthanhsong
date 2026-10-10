// Nhập văn bản Kinh Thánh có sẵn trong ứng dụng (phạm vi công cộng, đọc được khi không có mạng).
// Kết quả: static/text/<bản dịch>/<OSIS>.json = string[][] (chương → câu).
//
//   npm run import:text                  bản 1925 (tiếng Việt), cả 66 sách
//   npm run import:text -- Exod Num      chỉ vài sách
//   npm run import:text -- kjv           King James Version (tiếng Anh)
//   npm run import:text -- kjv Matt
//
// Thêm bản dịch: thêm một mục vào SOURCES với hàm load(book) trả về string[][].
import fs from 'node:fs/promises';

const canon = JSON.parse(await fs.readFile('content/canon.json', 'utf8'));
const enNames = JSON.parse(await fs.readFile('content/locales/en/canon.json', 'utf8')).books;

/**
 * Nguồn 1925 bị lỗi mã hóa: chữ "ỳ" thành dấu nháy kép ("k\"" thay cho "kỳ", "hu\"nh" thay cho "huỳnh").
 * Tiếng Việt không có âm tiết nào kết thúc bằng "k" hoặc có "u\"n", nên sửa an toàn, không đụng tới
 * dấu nháy thật. Chạy lại phép sửa này mỗi lần nhập để văn bản luôn đúng.
 */
export const repairSource = (v) =>
	v.replace(/(?<![\p{L}])([kK])"(?![\p{L}])/gu, '$1ỳ').replace(/hu"nh/g, 'huỳnh');

async function getJson(url, tries = 4) {
	for (let i = 1; ; i++) {
		const res = await fetch(url);
		if (res.ok) return JSON.parse((await res.text()).replace(/^﻿/, ''));
		if (i >= tries || res.status === 404) throw new Error(`HTTP ${res.status} ${url}`);
		await new Promise((r) => setTimeout(r, 1000 * i));
	}
}

const SOURCES = {
	// Bản Truyền Thống 1925. Nguồn: github.com/thiagobodruk/bible (json/vi_vie.json, 66 sách theo thứ tự chuẩn).
	vi1925: (() => {
		let all;
		return {
			async load(book) {
				all ??= await getJson('https://raw.githubusercontent.com/thiagobodruk/bible/master/json/vi_vie.json');
				if (all.length !== 66) throw new Error(`Cần 66 sách, nhận ${all.length}`);
				return all[book.index].chapters.map((c) => c.map((v) => repairSource(v.trim())));
			}
		};
	})(),
	// King James Version (1769). Nguồn: github.com/wldeh/bible-api (bibles/en-kjv), mỗi chương một file.
	kjv: {
		async load(book) {
			const slug = book.id === 'Song' ? 'songofsolomon' : enNames[book.id].toLowerCase().replace(/\s+/g, '');
			const base = `https://raw.githubusercontent.com/wldeh/bible-api/main/bibles/en-kjv/books/${slug}/chapters`;
			const chapters = [];
			for (let c = 1; ; c++) {
				let data;
				try {
					data = (await getJson(`${base}/${c}.json`)).data;
				} catch (e) {
					if (c > 1 && String(e.message).includes('404')) break;
					throw e;
				}
				const verses = [];
				// Bỏ dấu đoạn văn "¶" của bản in 1769.
				for (const v of data) verses[Number(v.verse) - 1] = v.text.replace(/¶/g, '').replace(/\s+/g, ' ').trim();
				chapters.push(Array.from(verses, (v) => v ?? ''));
			}
			return chapters;
		}
	}
};

const args = process.argv.slice(2);
const translation = SOURCES[args[0]] ? args.shift() : 'vi1925';
const only = args;
const source = SOURCES[translation];
const books = canon.books.filter((b) => !only.length || only.includes(b.id));

await fs.mkdir(`static/text/${translation}`, { recursive: true });
// Vài sách song song cho nhanh, mỗi sách tải chương lần lượt để không dội nguồn.
let next = 0;
await Promise.all(
	Array.from({ length: 6 }, async () => {
		while (next < books.length) {
			const book = books[next++];
			const chapters = await source.load(book);
			await fs.writeFile(`static/text/${translation}/${book.id}.json`, JSON.stringify(chapters));
			console.log(`${translation}/${book.id}: ${chapters.length} chương`);
		}
	})
);
