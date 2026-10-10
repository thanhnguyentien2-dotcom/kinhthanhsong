import { availableBookIds } from '#lib/content/loader.ts';
import { loadBookPage } from '#lib/content/page.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Chạy lúc build (prerender): zod và bộ kiểm tra nội dung không bị gửi xuống trình duyệt.
/** Prerender một trang cho mỗi sách đã có nội dung. */
export const entries: EntryGenerator = () => availableBookIds().map((book) => ({ book }));

export const load: PageServerLoad = ({ params, fetch }) => loadBookPage(params.book, fetch);
