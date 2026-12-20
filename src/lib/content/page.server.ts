import { error } from '@sveltejs/kit';
import { availableBookIds, canon, checkRefs, loadBook } from './loader.ts';

type Fetch = typeof fetch;

/** Danh sách sách cho bộ chọn sách và ô tìm kiếm: nhẹ, chỉ id, tên, đã có nội dung hay chưa. */
export function libraryList() {
	const ready = new Set(availableBookIds());
	return canon.books.map((b) => ({ id: b.id, name: b.name, ready: ready.has(b.id) }));
}

/** Dữ liệu một trang sách: nội dung đã kiểm tra chéo và văn bản. Chạy lúc build (prerender). */
export async function loadBookPage(id: string, fetchFn: Fetch) {
	const bundle = await loadBook(id);
	if (!bundle) error(404, 'Sách này chưa có nội dung minh họa.');

	const res = await fetchFn(`/text/${bundle.meta.translation}/${bundle.meta.id}.json`);
	if (!res.ok) error(500, `Thiếu văn bản ${bundle.meta.id}. Chạy: npm run import:text`);
	const text: string[][] = await res.json();
	checkRefs(bundle, text);
	return { bundle, text, library: libraryList() };
}

/**
 * Trang một sách bất kỳ trong 66 sách: sách có minh họa trả về `bundle`; sách còn lại chỉ có văn bản
 * (đọc thuần, không bản đồ). Chạy lúc build (prerender).
 */
export async function loadAnyBookPage(id: string, fetchFn: Fetch) {
	if (availableBookIds().includes(id)) return { ...(await loadBookPage(id, fetchFn)), plain: null };
	const book = canon.books.find((b) => b.id === id);
	if (!book) error(404, 'Không có sách này.');
	const res = await fetchFn(`/text/vi1925/${id}.json`);
	if (!res.ok) error(404, 'Sách này chưa có văn bản.');
	const text: string[][] = await res.json();
	return { bundle: null, text, library: libraryList(), plain: { id, name: book.name, testament: book.testament } };
}
