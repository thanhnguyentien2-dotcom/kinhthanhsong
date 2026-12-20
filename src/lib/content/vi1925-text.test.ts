// Guard: lỗi mã ký tự / lặp chữ / mất chữ đã từng lọt vào static/text/vi1925 không được quay lại.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const DIR = 'static/text/vi1925';

const RULES: [string, RegExp][] = [
	['chữ lặp ≥3 lần liền nhau', /(\p{L})\1\1/iu],
	['ký tự mã cũ (Þ þ ð Ð Ì Ò)', /[ÞþðÐÌÒ]/u],
	['dấu ? lặp hoặc dính vào chữ (mất nội dung)', /\?\?|\?(?=\p{L})/u],
	['câu bắt đầu bằng dấu gạch', /^\s*-/],
	['đđ', /[đĐ]{2}/u],
	['phụ âm đôi ở đầu từ', /(?<![\p{L}])([bcdghklmnpqrstvxđ])\1(?=\p{L})/iu],
	['phụ âm đôi giữa từ', /(?<=\p{L})([bcdfghklmnpqrstvxđ])\1(?=\p{L})/iu]
];

test('vi1925 không có lỗi mã ký tự / lặp chữ', () => {
	const bad: string[] = [];
	for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
		const chapters: string[][] = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'));
		chapters.forEach((c, i) =>
			c.forEach((v, j) => {
				for (const [name, re] of RULES) if (re.test(v)) bad.push(`${f} ${i + 1}:${j + 1} [${name}] ${v.slice(0, 80)}`);
			})
		);
	}
	assert.deepEqual(bad, []);
});
