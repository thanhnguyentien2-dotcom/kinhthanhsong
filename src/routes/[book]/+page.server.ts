import { error } from '@sveltejs/kit';
import { availableBookIds, checkRefs, loadBook } from '#lib/content/loader.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Chạy lúc build (prerender): zod và bộ kiểm tra nội dung không bị gửi xuống trình duyệt.
/** Prerender một trang cho mỗi sách đã có nội dung. */
export const entries: EntryGenerator = () => availableBookIds().map((book) => ({ book }));

export const load: PageServerLoad = async ({ params, fetch }) => {
	const bundle = await loadBook(params.book);
	if (!bundle) error(404, 'Sách này chưa có nội dung minh họa.');

	const res = await fetch(`/text/${bundle.meta.translation}/${bundle.meta.id}.json`);
	if (!res.ok) error(500, `Thiếu văn bản ${bundle.meta.id}. Chạy: npm run import:text`);
	const text: string[][] = await res.json();
	checkRefs(bundle, text);

	return { bundle, text };
};
