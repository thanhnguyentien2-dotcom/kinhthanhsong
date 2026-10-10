import { availableBookIds, canon, loadBook } from '#lib/content/loader.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const ready = new Set(availableBookIds());
	// Sách đã có nội dung: lời giới thiệu, danh sách sự kiện (để tính tiến độ đã đọc) và một cảnh làm ảnh bìa.
	const featured = (
		await Promise.all(
			canon.books
				.filter((b) => ready.has(b.id))
				.map(async (b) => {
					const bundle = await loadBook(b.id);
					if (!bundle) return null;
					// Ảnh bìa: cảnh nhiều chi tiết nhất của sách.
					const cover = Object.entries(bundle.scenes).sort((x, y) => y[1].items.length - x[1].items.length)[0];
					return {
						id: b.id,
						name: b.name,
						testament: b.testament,
						intro: bundle.meta.intro,
						events: bundle.events.map((e) => ({ id: e.id, title: e.title })),
						journey: bundle.routes.length > 0,
						cover: cover ? { id: cover[0], scene: cover[1] } : null
					};
				})
		)
	).filter((b) => b !== null);
	return {
		featured,
		groups: canon.groups.map((g) => {
			const books = canon.books.filter((b) => b.group === g.id);
			return {
				id: g.id,
				name: g.name,
				testament: books[0]?.testament ?? 'OT',
				books: books.map((b) => ({ id: b.id, name: b.name, ready: ready.has(b.id) }))
			};
		})
	};
};
