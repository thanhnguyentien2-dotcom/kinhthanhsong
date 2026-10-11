// Bước dọn sau `vite build --mode compact` (npm run build:compact): giữ đầu ra dưới giới hạn số file
// của hosting (mặc định 1000, đổi bằng BUILD_MAX_FILES).
//  - bỏ văn bản của các sách chưa có nội dung (ứng dụng chỉ đọc văn bản của sách đã có sự kiện);
//  - bỏ các trang chỉ dùng khi phát triển (/scenes, /models) và file rác của hệ điều hành;
//  - đếm lại, in thống kê theo thư mục, báo lỗi nếu vượt giới hạn.
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = 'build';
const MAX = Number(process.env.BUILD_MAX_FILES ?? 1000);
const DEV_PAGES = ['scenes', 'models'];

const ready = new Set(
	(await fs.readdir('content/books', { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)
);

async function walk(dir) {
	const out = [];
	for (const e of await fs.readdir(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) out.push(...(await walk(p)));
		else out.push(p);
	}
	return out;
}

let removed = 0;
const rm = async (p) => {
	await fs.rm(p, { recursive: true, force: true });
	removed++;
};

for (const file of await walk(OUT)) {
	const rel = path.relative(OUT, file).split(path.sep);
	const name = rel.at(-1);
	if (name === '.DS_Store' || name === 'Thumbs.db') await rm(file);
	// text/<bản dịch>/<OSIS>.json của sách chưa có nội dung
	else if (rel[0] === 'text' && rel.length === 3 && !ready.has(name.replace(/\.json(\.br|\.gz)?$/, ''))) await rm(file);
	// /scenes, /models: trang HTML và dữ liệu
	else if (DEV_PAGES.some((p) => rel[0] === p || rel[0].startsWith(`${p}.html`))) await rm(file);
}
for (const p of DEV_PAGES) await fs.rm(path.join(OUT, p), { recursive: true, force: true });

const files = await walk(OUT);
const byDir = {};
for (const f of files) {
	const top = path.relative(OUT, f).split(path.sep)[0];
	const key = top.includes('.') ? '(gốc)' : top;
	byDir[key] = (byDir[key] ?? 0) + 1;
}
console.log(`compact: đã bỏ ${removed} file, còn ${files.length} / ${MAX}`);
for (const [dir, n] of Object.entries(byDir).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${dir}`);
if (files.length > MAX) {
	console.error(`\nVượt giới hạn ${MAX} file. Mỗi sự kiện thêm 2 file (trang HTML + dữ liệu).`);
	process.exit(1);
}
