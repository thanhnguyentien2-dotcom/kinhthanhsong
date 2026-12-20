// Sửa các từ còn sót mã VNI cũ trong static/text/vi1925/*.json (chạy lại nhiều lần vẫn cho cùng kết quả).
// Chữ hoa đầu từ + một ký tự "dấu" thường: Aá→Ấ, Aù→Á, Eù→É, Où→Ó, Uù→Ú, Aï→Ạ ...
// Chỉ sửa trên văn bản thô để giữ nguyên định dạng file. Dùng: node scripts/fix-vi1925-vni.mjs [--dry]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../static/text/vi1925/', import.meta.url).pathname;
const dry = process.argv.includes('--dry');

const MAP = {
	Aá: 'Ấ', Aâ: 'Â', Aê: 'Ă', Aé: 'Ắ', Aù: 'Á', Aï: 'Ạ',
	Eá: 'Ế', Eâ: 'Ê', Eù: 'É',
	Oá: 'Ố', Oâ: 'Ô', Où: 'Ó', Oï: 'Ọ',
	Uù: 'Ú', Uû: 'Ủ'
};
// Chuỗi cố định, chỉ xuất hiện một lần (đã kiểm tra bằng tay).
const LITERAL = [['Biển-dỏ', 'Biển-đỏ']];

const re = new RegExp(`(?<![\\p{L}])(${Object.keys(MAP).join('|')})`, 'gu');
const counts = {};
let files = 0, verses = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
	const raw = readFileSync(join(dir, f), 'utf8');
	let n = 0;
	let out = raw.replace(re, (m, k) => { counts[k] = (counts[k] ?? 0) + 1; n++; return MAP[k]; });
	for (const [a, b] of LITERAL) out = out.split(a).join(b);
	if (out !== raw) {
		files++;
		JSON.parse(out); // phải còn là JSON hợp lệ
		const before = JSON.parse(raw).flat(), after = JSON.parse(out).flat();
		verses += before.filter((v, i) => v !== after[i]).length;
		if (!dry) writeFileSync(join(dir, f), out);
	}
}
for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`${k} → ${MAP[k]}  ${v}`);
console.log(`${files} file, ${verses} câu${dry ? ' (dry-run)' : ''}`);
