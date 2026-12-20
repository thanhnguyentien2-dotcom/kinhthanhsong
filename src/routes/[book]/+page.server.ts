import { canon } from '#lib/content/loader.ts';
import { loadAnyBookPage } from '#lib/content/page.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Chạy lúc build (prerender): zod và bộ kiểm tra nội dung không bị gửi xuống trình duyệt.
/** Prerender một trang cho mỗi sách trong 66 sách (sách chưa có minh họa chỉ đọc văn bản). */
export const entries: EntryGenerator = () => canon.books.map((b) => ({ book: b.id }));

export const load: PageServerLoad = ({ params, fetch }) => loadAnyBookPage(params.book, fetch);
