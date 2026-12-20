// Gỡ chú thích cuối câu lẫn vào văn bản KJV (static/text/kjv/*.json), ví dụ
// "…upon the earth: and it was so.1.11 grass: Heb. tender grass" -> bỏ từ "1.11 " trở đi.
// Quy tắc: nếu câu chương.câu chứa chuỗi "<chương>.<câu> " (nhãn chú thích của chính câu đó), cắt từ đó đến hết.
// Chạy lại nhiều lần vẫn cho cùng kết quả. Dùng: node scripts/fix-kjv-notes.mjs [--dry]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../static/text/kjv/', import.meta.url).pathname;
const dry = process.argv.includes('--dry');
let files = 0, verses = 0, left = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
	const raw = readFileSync(join(dir, f), 'utf8');
	const book = JSON.parse(raw);
	let n = 0;
	const out = book.map((ch, ci) => ch.map((v, vi) => {
		const i = v.indexOf(`${ci + 1}.${vi + 1} `);
		if (i < 0) return v;
		n++;
		return v.slice(0, i).trimEnd();
	}));
	for (const v of out.flat()) if (/\d+\.\d+ /.test(v)) left++;
	if (n) {
		files++; verses += n;
		if (!dry) writeFileSync(join(dir, f), JSON.stringify(out));
	}
}
console.log(`${files} file, ${verses} câu${dry ? ' (dry-run)' : ''}; còn nghi ngờ: ${left}`);
