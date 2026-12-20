import { z } from 'zod';
import canonJson from '../../../content/canon.json';
import placesJson from '../../../content/places.json';
import charactersJson from '../../../content/characters.json';
import imagesLock from '../../../content/images.lock.json';
import { checkBook, checkLocale, checkRefs as refErrors, fail } from './validate';
import { LOCALES, BASE_LOCALE, type Locale } from './locale';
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
	BookMetaText,
	CanonText,
	CharacterText,
	EventText,
	ExplainText,
	PlaceText,
	SceneText,
	type BookBundle,
	type BookLocale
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

// Bản dịch nội dung: content/locales/<mã>/... (mã thư mục phải có trong LOCALES).
const LOC = '../../../content/locales';
const sharedFiles = import.meta.glob('../../../content/locales/*/{places,characters,canon}.json', { eager: true, import: 'default' });
const bookLocaleFiles = import.meta.glob('../../../content/locales/*/books/*/*.json', { import: 'default' });
const otherLocales = LOCALES.filter((l) => l !== BASE_LOCALE);
const shared = <T extends z.ZodType>(lang: Locale, file: string, key: string | null, schema: T) => {
	const raw = sharedFiles[`${LOC}/${lang}/${file}.json`] as Record<string, unknown> | undefined;
	return raw ? schema.parse(key ? raw[key] : raw) : undefined;
};
const placeTexts = Object.fromEntries(otherLocales.map((l) => [l, shared(l, 'places', 'places', z.record(z.string(), PlaceText)) ?? {}]));
const characterTexts = Object.fromEntries(otherLocales.map((l) => [l, shared(l, 'characters', 'characters', z.record(z.string(), CharacterText)) ?? {}]));
/** Tên sách và nhóm sách theo ngôn ngữ (ngoài ngôn ngữ gốc). */
export const canonTexts: Partial<Record<Locale, CanonText>> = Object.fromEntries(
	otherLocales.map((l) => [l, shared(l, 'canon', null, CanonText) ?? { groups: {}, books: {} }])
);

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

/** Tên và viết tắt dùng để tra cứu dù giao diện đang hiển thị ngôn ngữ nào. */
export function libraryList() {
	return canon.books.map(({ id, name }) => ({
		id,
		name,
		ready: !!metas[id],
		englishName: canonTexts.en?.books[id],
		abbr: metas[id]?.abbr ?? (id === 'John' ? 'Gi' : undefined)
	}));
}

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

	const bundle: BookBundle = { meta, events, routes, places: {}, characters: {}, scenes: {}, explain: {}, images: {}, locales: {} };
	crossCheck(bundle, scenes, explain);
	for (const lang of otherLocales) {
		const loc = await loadBookLocale(lang, id);
		const { errors } = checkLocale({ ...bundle, scenes, explain, images, places, characters }, loc);
		if (errors.length) fail(id, `Bản dịch ${lang} của`, errors);
		bundle.locales[lang] = pick(bundle, loc);
	}
	return bundle;
}

async function loadBookLocale(lang: Locale, id: string): Promise<BookLocale> {
	const file = async <T extends z.ZodType>(name: string, key: string | null, schema: T): Promise<z.infer<T> | undefined> => {
		const raw = (await bookLocaleFiles[`${LOC}/${lang}/books/${id}/${name}.json`]?.()) as Record<string, unknown> | undefined;
		return raw ? schema.parse(key ? raw[key] : raw) : undefined;
	};
	return {
		meta: await file('book', null, BookMetaText),
		events: (await file('events', 'events', z.record(z.string(), EventText))) ?? {},
		scenes: (await file('scenes', 'scenes', z.record(z.string(), SceneText))) ?? {},
		explain: (await file('explain', 'explain', z.record(z.string(), ExplainText))) ?? {},
		places: placeTexts[lang] ?? {},
		characters: characterTexts[lang] ?? {}
	};
}

/** Chỉ gửi xuống trình duyệt bản dịch của những gì sách này dùng. */
function pick(b: BookBundle, loc: BookLocale): BookLocale {
	const only = <T>(rec: Record<string, T>, ids: Iterable<string>) =>
		Object.fromEntries([...ids].filter((k) => rec[k]).map((k) => [k, rec[k]]));
	return {
		meta: loc.meta,
		events: only(loc.events, b.events.map((e) => e.id)),
		scenes: only(loc.scenes, Object.keys(b.scenes)),
		explain: only(loc.explain, Object.keys(b.explain)),
		places: only(loc.places, Object.keys(b.places)),
		characters: only(loc.characters, Object.keys(b.characters))
	};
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
