// Kiểm tra toàn bộ nội dung mà không cần chạy Vite: node scripts/validate-content.mjs [OSIS ...]
// Dùng cùng bộ kiểm tra với lúc build (src/lib/content/validate.ts), nên lỗi ở đây cũng là lỗi build.
// Chạy file .ts trực tiếp nhờ --experimental-strip-types (có trong npm run validate; Node 22.6+).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import {
	BookMeta, Canon, Character, Event, Explain, ImageLock, Place, RouteCollection, Scene,
	BookMetaText, CanonText, CharacterText, EventText, ExplainText, PlaceText, SceneText
} from '../src/lib/content/schema.ts';
import { checkBook, checkLocale, checkRefs } from '../src/lib/content/validate.ts';
import { LOCALES, BASE_LOCALE } from '../src/lib/content/locale.ts';

const root = new URL('..', import.meta.url).pathname;
const json = (...p) => JSON.parse(readFileSync(join(root, ...p), 'utf8'));
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

const canon = Canon.parse(json('content', 'canon.json'));
const places = Object.fromEntries(z.array(Place).parse(json('content', 'places.json').places).map((p) => [p.id, p]));
const characters = Object.fromEntries(z.array(Character).parse(json('content', 'characters.json').characters).map((c) => [c.id, c]));

// Bản dịch dùng chung (địa danh, nhân vật, tên sách) theo từng ngôn ngữ khác ngôn ngữ gốc.
const langs = LOCALES.filter((l) => l !== BASE_LOCALE);
const opt = (schema, ...p) => (existsSync(join(root, ...p)) ? schema.parse(json(...p)) : undefined);
const sharedLoc = {};
let bad = 0;
for (const l of langs) {
	const dir = ['content', 'locales', l];
	const errs = [];
	try {
		const pl = opt(z.object({ places: z.record(z.string(), PlaceText) }), ...dir, 'places.json')?.places ?? {};
		const ch = opt(z.object({ characters: z.record(z.string(), CharacterText) }), ...dir, 'characters.json')?.characters ?? {};
		const cn = opt(CanonText, ...dir, 'canon.json') ?? { groups: {}, books: {} };
		for (const id of Object.keys(pl)) if (!places[id]) errs.push(`places: id lạ "${id}"`);
		for (const id of Object.keys(ch)) if (!characters[id]) errs.push(`characters: id lạ "${id}"`);
		for (const id of Object.keys(cn.books)) if (!canon.books.some((b) => b.id === id)) errs.push(`canon.books: id lạ "${id}"`);
		for (const id of Object.keys(cn.groups)) if (!canon.groups.some((g) => g.id === id)) errs.push(`canon.groups: id lạ "${id}"`);
		const noName = canon.books.filter((b) => !cn.books[b.id]).length;
		sharedLoc[l] = { places: pl, characters: ch };
		console.log(`${errs.length ? '✘' : '✔'} [${l}] dùng chung: ${Object.keys(pl).length} địa danh, ${Object.keys(ch).length} nhân vật, ${canon.books.length - noName}/${canon.books.length} tên sách`);
	} catch (e) {
		errs.push(e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n- ') : String(e.message ?? e));
	}
	for (const e of errs) console.log(`   - ${e}`);
	bad += errs.length;
}

const images = existsSync(join(root, 'content', 'images.lock.json')) ? ImageLock.parse(json('content', 'images.lock.json')) : {};

const booksDir = join(root, 'content', 'books');
const only = process.argv.slice(2);
const ids = readdirSync(booksDir).filter((d) => existsSync(join(booksDir, d, 'book.json')) && (!only.length || only.includes(d)));
if (!ids.length) {
	console.error('Không tìm thấy sách nào để kiểm tra.');
	process.exit(1);
}

for (const id of ids) {
	const dir = join('content', 'books', id);
	const errors = [];
	try {
		const meta = BookMeta.parse(json(dir, 'book.json'));
		const events = z.object({ events: z.array(Event) }).parse(json(dir, 'events.json')).events;
		const routes = existsSync(join(root, dir, 'routes.geojson')) ? RouteCollection.parse(json(dir, 'routes.geojson')).features : [];
		const scenes = existsSync(join(root, dir, 'scenes.json')) ? z.object({ scenes: z.record(z.string(), Scene) }).parse(json(dir, 'scenes.json')).scenes : {};
		const explain = existsSync(join(root, dir, 'explain.json')) ? z.object({ explain: z.record(z.string(), Explain) }).parse(json(dir, 'explain.json')).explain : {};
		const book = { meta, events, routes, scenes, explain, images, places, characters };
		errors.push(...checkBook(book));

		const textFile = join('static', 'text', meta.translation, `${id}.json`);
		if (existsSync(join(root, textFile))) errors.push(...checkRefs(book, json(textFile)));
		else errors.push(`thiếu văn bản ${textFile} (npm run import:text -- ${id})`);

		const noScene = events.filter((e) => !e.scene).length;
		console.log(`${errors.length ? '✘' : '✔'} ${id}: ${events.length} sự kiện, ${Object.keys(scenes).length} cảnh, ${Object.keys(explain).length} bản chi tiết, ${meta.acts.length} hồi, ${routes.length} đoạn đường ${dim(`(${noScene} sự kiện chưa có cảnh)`)}`);

		for (const l of langs) {
			const ld = ['content', 'locales', l, 'books', id];
			const loc = {
				meta: opt(BookMetaText, ...ld, 'book.json'),
				events: opt(z.object({ events: z.record(z.string(), EventText) }), ...ld, 'events.json')?.events ?? {},
				scenes: opt(z.object({ scenes: z.record(z.string(), SceneText) }), ...ld, 'scenes.json')?.scenes ?? {},
				explain: opt(z.object({ explain: z.record(z.string(), ExplainText) }), ...ld, 'explain.json')?.explain ?? {},
				places: sharedLoc[l]?.places ?? {},
				characters: sharedLoc[l]?.characters ?? {}
			};
			const r = checkLocale(book, loc);
			errors.push(...r.errors.map((e) => `[${l}] ${e}`));
			const shown = r.missing.slice(0, 6).join(', ') + (r.missing.length > 6 ? ', …' : '');
			console.log(`   ${r.missing.length ? '…' : '✔'} [${l}] ${r.missing.length ? `còn thiếu ${r.missing.length}: ${dim(shown)}` : 'đã dịch đủ'}`);
		}
	} catch (e) {
		errors.push(e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n- ') : String(e.message ?? e));
	}
	for (const e of errors) console.log(`   - ${e}`);
	bad += errors.length;
}
if (bad) {
	console.error(`\n${bad} lỗi.`);
	process.exit(1);
}
