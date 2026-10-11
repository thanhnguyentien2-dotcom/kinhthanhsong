// Tạo biểu tượng ứng dụng (PWA) từ logo ngọn lửa: static/icons/*.png và static/favicon.svg.
// Chạy lại khi đổi logo: npm run build:icons
import fs from 'node:fs/promises';
import sharp from 'sharp';

const FLAME = 'M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.3-5.4 3.6-7.6.3 1.6 1.2 2.7 2.3 3.2C11 7.7 12.4 5 15 3c-.3 2.8.6 4.6 2 6.3 1 1.3 1.5 2.9 1.5 5.1 0 3.9-2.6 6.6-6.5 6.6z';
const BG = '#d9752c';
const FG = '#fff8ec';

/**
 * scale = phần của khung mà ngọn lửa chiếm; radius = bo góc (0 cho bản maskable: hệ điều hành tự cắt,
 * ngọn lửa phải nằm trong vùng an toàn 80% ở giữa).
 */
const svg = (size, scale, radius) => {
	const s = (size * scale) / 24;
	const off = (size - 24 * s) / 2;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" rx="${radius}" fill="${BG}"/>
<path d="${FLAME}" fill="${FG}" transform="translate(${off} ${off}) scale(${s})"/>
</svg>`;
};

await fs.mkdir('static/icons', { recursive: true });
const out = [
	['icon-192.png', 192, 0.62, 42],
	['icon-512.png', 512, 0.62, 112],
	['maskable-512.png', 512, 0.5, 0],
	['apple-touch-icon.png', 180, 0.6, 0]
];
for (const [name, size, scale, radius] of out) {
	await sharp(Buffer.from(svg(size, scale, radius))).png().toFile(`static/icons/${name}`);
	console.log(`static/icons/${name}`);
}
await fs.writeFile('static/favicon.svg', svg(64, 0.66, 14));
console.log('static/favicon.svg');
