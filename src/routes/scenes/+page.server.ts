import { dev } from '$app/env';
import { availableBookIds, loadBook } from '#lib/content/loader.ts';
import type { PageServerLoad } from './$types';

/**
 * Thư viện cảnh: trang xem nhanh mọi cảnh vẽ phác của mọi sách, chỉ dùng khi phát triển.
 * Bản build không chứa dữ liệu (trang vẫn được prerender nhưng rỗng).
 */
export const load: PageServerLoad = async () => {
	if (!dev) return { books: [] };
	const books = [];
	for (const id of availableBookIds()) {
		const b = await loadBook(id);
		if (!b) continue;
		books.push({
			id,
			title: b.meta.title,
			cards: b.events.map((e, i) => ({
				n: i + 1,
				eventId: e.id,
				title: e.title,
				refs: e.refs,
				sceneId: e.scene ?? null,
				scene: e.scene ? b.scenes[e.scene] : null
			}))
		});
	}
	return { books };
};
