import { z } from 'zod';
import canonJson from '../../../content/canon.json';
import placesJson from '../../../content/places.json';
import charactersJson from '../../../content/characters.json';
import {
	BookMeta,
	Canon,
	Character,
	Event,
	Place,
	RouteCollection,
	type BookBundle
} from './schema';

// Thêm một sách = tạo thư mục content/books/<OSIS>/ với book.json, events.json, routes.geojson.
// Không cần sửa code: glob tự tìm. Nội dung sai cấu trúc sẽ làm build (prerender) thất bại.
const DIR = '../../../content/books';
const metaFiles = import.meta.glob('../../../content/books/*/book.json', {
	eager: true,
	import: 'default'
});
const eventFiles = import.meta.glob('../../../content/books/*/events.json', { import: 'default' });
const routeFiles = import.meta.glob('../../../content/books/*/routes.geojson', {
	query: '?raw',
	import: 'default'
});

export const canon = Canon.parse(canonJson);
const places = Object.fromEntries(
	z.array(Place).parse(placesJson.places).map((p) => [p.id, p])
);
const characters = Object.fromEntries(
	z.array(Character).parse(charactersJson.characters).map((c) => [c.id, c])
);

const metas = Object.fromEntries(
	Object.values(metaFiles).map((m) => {
		const meta = BookMeta.parse(m);
		return [meta.id, meta];
	})
);

export const availableBookIds = (): string[] => Object.keys(metas);

export async function loadBook(id: string): Promise<BookBundle | null> {
	const meta = metas[id];
	if (!meta) return null;

	const rawEvents = await eventFiles[`${DIR}/${id}/events.json`]?.();
	const events = z.object({ events: z.array(Event) }).parse(rawEvents).events;

	const loadRoutes = routeFiles[`${DIR}/${id}/routes.geojson`];
	const routes = loadRoutes
		? RouteCollection.parse(JSON.parse((await loadRoutes()) as string)).features
		: [];

	const bundle: BookBundle = { meta, events, routes, places: {}, characters: {} };
	crossCheck(bundle);
	return bundle;
}

/** Kiểm tra liên kết giữa các file và chỉ gửi xuống trình duyệt địa danh/nhân vật sách này dùng. */
function crossCheck(b: BookBundle) {
	const errors: string[] = [];
	const hyps = new Set(['*', ...b.meta.hypotheses.map((h) => h.id)]);
	const eventIds = new Set<string>();

	for (const e of b.events) {
		if (eventIds.has(e.id)) errors.push(`sự kiện trùng id: ${e.id}`);
		eventIds.add(e.id);
		for (const [h, pid] of Object.entries(e.places)) {
			if (!hyps.has(h)) errors.push(`${e.id}: giả thuyết lạ "${h}"`);
			if (!places[pid]) errors.push(`${e.id}: thiếu địa danh "${pid}" trong places.json`);
			else b.places[pid] = places[pid];
		}
		for (const cid of e.characters) {
			if (!characters[cid]) errors.push(`${e.id}: thiếu nhân vật "${cid}" trong characters.json`);
			else b.characters[cid] = characters[cid];
		}
	}
	for (const r of b.routes) {
		const { event, hypothesis } = r.properties;
		if (!eventIds.has(event)) errors.push(`routes: sự kiện lạ "${event}"`);
		if (!hyps.has(hypothesis)) errors.push(`routes: giả thuyết lạ "${hypothesis}"`);
	}
	if (errors.length) throw new Error(`Nội dung sách ${b.meta.id} lỗi:\n- ${errors.join('\n- ')}`);
}

/** Kiểm tra mọi tham chiếu câu đều có trong văn bản. */
export function checkRefs(b: BookBundle, text: string[][]) {
	const errors: string[] = [];
	for (const e of b.events)
		for (const r of e.refs) {
			const ch = text[r.c - 1];
			if (!ch) errors.push(`${e.id}: không có chương ${r.c}`);
			else if (r.v && (r.v[0] > r.v[1] || r.v[1] > ch.length))
				errors.push(`${e.id}: ${r.c}:${r.v[0]}-${r.v[1]} vượt quá ${ch.length} câu`);
		}
	if (errors.length) throw new Error(`Tham chiếu sai trong ${b.meta.id}:\n- ${errors.join('\n- ')}`);
}
