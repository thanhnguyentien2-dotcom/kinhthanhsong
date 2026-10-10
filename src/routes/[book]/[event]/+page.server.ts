import { error } from '@sveltejs/kit';
import { availableBookIds, loadBook } from '#lib/content/loader.ts';
import { loadBookPage } from '#lib/content/page.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

/**
 * Mỗi sự kiện có một trang tĩnh riêng (/Exod/ex-red-sea) để liên kết chia sẻ có tiêu đề và
 * mô tả đúng sự kiện đó. Trang vẫn là cùng một ứng dụng: mở ra là đúng chỗ đó.
 */
export const entries: EntryGenerator = async () => {
	const out: { book: string; event: string }[] = [];
	for (const book of availableBookIds()) {
		const b = await loadBook(book);
		for (const e of b?.events ?? []) out.push({ book, event: e.id });
	}
	return out;
};

export const load: PageServerLoad = async ({ params, fetch }) => {
	const page = await loadBookPage(params.book, fetch);
	if (!page.bundle.events.some((e) => e.id === params.event)) error(404, 'Không có sự kiện này.');
	return { ...page, event: params.event };
};
