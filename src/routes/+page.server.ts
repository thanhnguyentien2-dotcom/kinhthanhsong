import { availableBookIds, canon, loadBook } from '#lib/content/loader.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const ready = new Set(availableBookIds());
	// Sách đã có nội dung: lấy lời giới thiệu và số sự kiện để giới thiệu ngay ở trang đầu.
	const featured = (
		await Promise.all(
			canon.books
				.filter((b) => ready.has(b.id))
				.map(async (b) => {
					const bundle = await loadBook(b.id);
					if (!bundle) return null;
					return {
						id: b.id,
						name: b.name,
						intro: bundle.meta.intro,
						events: bundle.events.length,
						journey: bundle.routes.length > 0
					};
				})
		)
	).filter((b) => b !== null);
	const groups = canon.groups.map((g) => {
		const books = canon.books.filter((b) => b.group === g.id);
		return {
			...g,
			testament: books[0]?.testament ?? 'OT',
			books: books.map((b) => ({ id: b.id, name: b.name, ready: ready.has(b.id) }))
		};
	});
	return {
		featured,
		testaments: [
			{ id: 'OT', name: 'Cựu Ước', groups: groups.filter((g) => g.testament === 'OT') },
			{ id: 'NT', name: 'Tân Ước', groups: groups.filter((g) => g.testament === 'NT') }
		]
	};
};
