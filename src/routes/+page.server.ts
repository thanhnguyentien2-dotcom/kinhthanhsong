import { availableBookIds, canon } from '#lib/content/loader.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const ready = new Set(availableBookIds());
	return {
		groups: canon.groups.map((g) => ({
			...g,
			books: canon.books
				.filter((b) => b.group === g.id)
				.map((b) => ({ id: b.id, name: b.name, ready: ready.has(b.id) }))
		}))
	};
};
