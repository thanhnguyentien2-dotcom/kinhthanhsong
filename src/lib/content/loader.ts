import { z } from 'zod';
import canonJson from '../../../content/canon.json';
import placesJson from '../../../content/places.json';
import charactersJson from '../../../content/characters.json';
import imagesLock from '../../../content/images.lock.json';
import { checkBook, checkRefs as refErrors, fail } from './validate';
import {
	BookMeta,
	Canon,
	Character,
	Event,
	Place,
	RouteCollection,
	Explain,
	ImageLock,
	Scene,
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
const explainFiles = import.meta.glob('../../../content/books/*/explain.json', { import: 'default' });
const sceneFiles = import.meta.glob('../../../content/books/*/scenes.json', { import: 'default' });
const routeFiles = import.meta.glob('../../../content/books/*/routes.geojson', {
	query: '?raw',
	import: 'default'
});

export const canon = Canon.parse(canonJson);
const places = Object.fromEntries(
	z.array(Place).parse(placesJson.places).map((p) => [p.id, p])
);
const images = ImageLock.parse(imagesLock);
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

	const rawScenes = await sceneFiles[`${DIR}/${id}/scenes.json`]?.();
	const scenes = rawScenes ? z.object({ scenes: z.record(z.string(), Scene) }).parse(rawScenes).scenes : {};

	const rawExplain = await explainFiles[`${DIR}/${id}/explain.json`]?.();
	const explain = rawExplain ? z.object({ explain: z.record(z.string(), Explain) }).parse(rawExplain).explain : {};

	const bundle: BookBundle = { meta, events, routes, places: {}, characters: {}, scenes: {}, explain: {}, images: {} };
	crossCheck(bundle, scenes, explain);
	return bundle;
}

/** Kiểm tra liên kết giữa các file và chỉ gửi xuống trình duyệt địa danh/nhân vật/cảnh sách này dùng. */
function crossCheck(b: BookBundle, scenes: Record<string, Scene>, explain: Record<string, Explain>) {
	const errors = checkBook({ ...b, scenes, explain, images, places, characters });
	if (errors.length) fail(b.meta.id, 'Nội dung sách', errors);
	for (const e of b.events) {
		for (const pid of Object.values(e.places)) b.places[pid] = places[pid];
		for (const cid of e.characters) b.characters[cid] = characters[cid];
		if (e.scene) b.scenes[e.scene] = scenes[e.scene];
		if (explain[e.id]) {
			b.explain[e.id] = explain[e.id];
			for (const st of explain[e.id].steps) if (st.photo && images[st.photo.id]) b.images[st.photo.id] = images[st.photo.id];
		}
	}
}

/** Kiểm tra mọi tham chiếu câu đều có trong văn bản (và độ phủ với sách "full"). */
export function checkRefs(b: BookBundle, text: string[][]) {
	const errors = refErrors(b, text);
	if (errors.length) fail(b.meta.id, 'Tham chiếu sai trong', errors);
}
