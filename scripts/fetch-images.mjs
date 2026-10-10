// Tải ảnh mở nguồn từ Wikimedia Commons về static/img và ghi thông tin giấy phép vào content/images.lock.json.
// Dùng: npm run fetch:images [-- --force]   (chỉ tải ảnh chưa có; --force tải lại tất cả)
// Chỉ chấp nhận phạm vi công cộng, CC0, CC BY, CC BY-SA. Giấy phép khác làm script thất bại.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const UA = 'KinhThanhSong/0.1 (educational Bible-reading app; image fetch script)';
const MAX_W = 1600; // tải bản rộng nhất cần thiết rồi nén lại về WebP 1200 px
const OUT_W = 1200;
const OK = /^(Public domain|CC0|CC BY(-SA)? \d(\.\d)?|CC BY(-SA)?$|PD|No restrictions)/i;
const force = process.argv.includes('--force');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s = '') =>
	s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

async function getJson(url) {
	for (let i = 0; i < 6; i++) {
		const r = await fetch(url, { headers: { 'User-Agent': UA } });
		if (r.ok) return r.json();
		await sleep(2500 * (i + 1));
	}
	throw new Error(`Không gọi được: ${url}`);
}
async function getBytes(url) {
	for (let i = 0; i < 6; i++) {
		const r = await fetch(url, { headers: { 'User-Agent': UA } });
		if (r.ok) return Buffer.from(await r.arrayBuffer());
		await sleep(8000 * (i + 1));
	}
	throw new Error(`Không tải được: ${url}`);
}

const manifest = JSON.parse(await fs.readFile('content/images.json', 'utf8')).images;
const lockPath = 'content/images.lock.json';
const lock = JSON.parse(await fs.readFile(lockPath, 'utf8').catch(() => '{}'));
await fs.mkdir('static/img', { recursive: true });

// Bỏ ảnh không còn trong manifest.
for (const id of Object.keys(lock)) {
	if (!manifest[id]) {
		await fs.rm(path.join('static/img', lock[id].file), { force: true });
		delete lock[id];
	}
}

let bad = 0;
for (const [id, m] of Object.entries(manifest)) {
	if (lock[id] && !force && lock[id].commons === m.commons) continue;
	const q = new URLSearchParams({
		format: 'json', action: 'query', titles: `File:${m.commons}`, prop: 'imageinfo',
		iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(MAX_W),
		iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|Credit|AttributionRequired'
	});
	const d = await getJson(`https://commons.wikimedia.org/w/api.php?${q}`);
	const page = Object.values(d.query?.pages ?? {})[0];
	const ii = page?.imageinfo?.[0];
	if (!ii) { console.error(`✘ ${id}: không thấy file "${m.commons}" trên Commons`); bad++; continue; }
	const md = ii.extmetadata ?? {};
	const license = md.LicenseShortName?.value ?? '?';
	if (!OK.test(license)) { console.error(`✘ ${id}: giấy phép không được chấp nhận: ${license}`); bad++; continue; }
	const useThumb = ii.width > MAX_W;
	const url = useThumb ? ii.thumburl : ii.url;
	const raw = await getBytes(url);
	// Nén lại: WebP, tối đa 1200 px ngang (cạnh dài tối đa 1800), đủ nét cho khung hiển thị và nhẹ cho di động.
	const img = sharp(raw, { failOn: 'none' }).rotate();
	const meta = await img.metadata();
	const scale = Math.min(1, OUT_W / (meta.width ?? OUT_W), 1800 / (meta.height ?? 1800));
	const bytes = await img
		.resize(Math.round((meta.width ?? OUT_W) * scale), Math.round((meta.height ?? OUT_W) * scale))
		.webp({ quality: 74, effort: 5 })
		.toBuffer();
	const out = await sharp(bytes).metadata();
	const file = `${id}.webp`;
	await fs.writeFile(path.join('static/img', file), bytes);
	lock[id] = {
		commons: m.commons,
		file,
		w: out.width,
		h: out.height,
		alt: m.alt,
		author: strip(md.Artist?.value) || 'Không rõ tác giả',
		license,
		licenseUrl: md.LicenseUrl?.value ?? '',
		source: ii.descriptionurl
	};
	await fs.writeFile(lockPath, JSON.stringify(lock, null, 1)); // lưu từng ảnh để chạy lại thì tiếp tục được
	console.log(`✔ ${id}: ${license} · ${(bytes.length / 1024) | 0} KB · ${lock[id].w}×${lock[id].h}`);
	await sleep(2500);
}

await fs.writeFile(lockPath, JSON.stringify(lock, null, 1));

// Bảng ghi công cho người đọc kho mã.
const rows = Object.entries(lock).map(
	([id, l]) => `| ${id} | ${l.author.replace(/\|/g, '/')} | [${l.license}](${l.licenseUrl || l.source}) | [Commons](${l.source}) |`
);
await fs.writeFile(
	'static/img/CREDITS.md',
	`# Ghi công ảnh\n\nẢnh lấy từ Wikimedia Commons, đã cắt/co lại để hiển thị. Giữ nguyên giấy phép gốc.\n\n| Ảnh | Tác giả | Giấy phép | Nguồn |\n|---|---|---|---|\n${rows.join('\n')}\n`
);
if (bad) { console.error(`\n${bad} ảnh lỗi.`); process.exit(1); }
console.log(`\nXong: ${Object.keys(lock).length} ảnh.`);
