/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />

/**
 * Service worker: cài được như ứng dụng và đọc được khi không có mạng.
 *
 *  - Cài đặt: lưu sẵn khung ứng dụng (JS/CSS/font tiếng Việt-Latin), trang chủ, trang các sách đã có
 *    nội dung cùng dữ liệu của chúng, bản đồ nền, biểu tượng, và văn bản có sẵn (1925, KJV) của các sách đó.
 *  - Trang sự kiện, ảnh, văn bản sách khác: lưu khi mở lần đầu.
 *  - Mỗi bản build là một phiên bản cache riêng; bản mới chờ người dùng bấm "Tải lại" (hoặc đóng mọi tab)
 *    rồi mới thay, để trang đang mở không bị trộn mã cũ và mới.
 *  - Bỏ qua mọi yêu cầu ra ngoài (tile bản đồ trực tuyến, YouVersion): những phần đó vốn có đường lùi offline.
 */
import { immutable, assets, prerendered as pages } from '$app/manifest';
import { version, dev } from '$app/env';

const sw = self as unknown as ServiceWorkerGlobalScope;
const STATIC = `static-${version}`;
const RUNTIME = `runtime-${version}`;
/** Khi chạy dev: không can thiệp để HMR hoạt động bình thường. */
const DEV = dev;
const build: string[] = immutable.map((f) => `/${f.path.replace(/^\//, '')}`);
const files: string[] = assets.map((f) => `/${String(f.path).replace(/^\//, '')}`);
const prerendered: string[] = pages.map((p) => `/${String(p.path).replace(/^\//, '')}`);

/** Sách đã có nội dung = trang prerender một cấp, trừ các trang dành cho dev. */
const books = prerendered.filter((p) => /^\/[A-Za-z0-9]+$/.test(p) && !['/scenes', '/models'].includes(p));
const pageSet = new Set(prerendered);
const PRECACHE = [
	// Font: chỉ bộ chữ Latin/tiếng Việt và định dạng woff2.
	...build.filter((f) => !/(cyrillic|greek|hebrew|math|symbols)/.test(f) && !/\.woff$/.test(f)),
	...files.filter(
		(f) =>
			/^\/(manifest\.webmanifest|favicon\.svg)$/.test(f) ||
			f.startsWith('/icons/') ||
			f.startsWith('/basemap/') ||
			books.some((b) => f === `/text/vi1925${b}.json` || f === `/text/kjv${b}.json`)
	),
	'/',
	...['/__data.json', ...books, ...books.map((b) => `${b}/__data.json`)].filter((p) => pageSet.has(p))
];

sw.addEventListener('install', (event) => {
	event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)));
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys()) if (key !== STATIC && key !== RUNTIME) await caches.delete(key);
			await sw.clients.claim();
		})()
	);
});

sw.addEventListener('message', (event) => {
	if (event.data?.type === 'SKIP_WAITING') sw.skipWaiting();
});

sw.addEventListener('fetch', (event) => {
	const req = event.request;
	if (DEV || req.method !== 'GET') return;
	const url = new URL(req.url);
	if (url.origin !== sw.location.origin) return;

	if (url.pathname.startsWith('/_app/immutable/') || /^\/(text|img|basemap|icons)\//.test(url.pathname)) {
		event.respondWith(cacheFirst(req));
	} else if (req.mode === 'navigate' || url.pathname.endsWith('__data.json')) {
		event.respondWith(networkFirst(req, url));
	} else {
		event.respondWith(cacheFirst(req));
	}
});

/** Có trong cache thì dùng ngay; chưa có thì tải và lưu lại. */
async function cacheFirst(req: Request): Promise<Response> {
	// ignoreVary: file đã lưu sẵn không kèm header Origin, còn module script và font được tải với Origin;
	// máy chủ trả "Vary: Origin" thì nếu không bỏ qua sẽ không bao giờ khớp.
	const hit = await caches.match(req, MATCH);
	if (hit) return hit;
	const res = await fetch(req);
	if (res.ok && res.type === 'basic') (await caches.open(RUNTIME)).put(req, res.clone());
	return res;
}

/**
 * Trang và dữ liệu trang: lấy bản mới nhất từ mạng (chờ tối đa 4 giây nếu đã có bản lưu), lỗi thì dùng
 * bản đã lưu. Trang sự kiện chưa từng mở khi offline: mở trang của sách đó (app tự quay về chỗ đang đọc).
 */
async function networkFirst(req: Request, url: URL): Promise<Response> {
	const cached = await caches.match(req, MATCH);
	try {
		const net = fetch(req).then(async (res) => {
			if (res.ok && res.type === 'basic') (await caches.open(RUNTIME)).put(req, res.clone());
			return res;
		});
		return cached ? await Promise.race([net, timeout(4000).then(() => cached)]) : await net;
	} catch {
		if (cached) return cached;
		if (req.mode === 'navigate') {
			// Chuyển hẳn sang trang sách (không trả nội dung tại địa chỉ cũ: trang dùng đường dẫn tương đối).
			const book = url.pathname.match(/^\/[A-Za-z0-9]+/)?.[0];
			if (book && book !== url.pathname && (await caches.match(book, MATCH))) return Response.redirect(book, 302);
			if (url.pathname !== '/' && (await caches.match('/', MATCH))) return Response.redirect('/', 302);
		}
		return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
	}
}

const MATCH: CacheQueryOptions = { ignoreSearch: true, ignoreVary: true };
const timeout = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
