// Kiểm tra toàn bộ nội dung mà không cần chạy Vite: node scripts/validate-content.mjs [OSIS ...]
// Dùng cùng bộ kiểm tra với lúc build (src/lib/content/validate.ts), nên lỗi ở đây cũng là lỗi build.
// Chạy file .ts trực tiếp nhờ --experimental-strip-types (có trong npm run validate; Node 22.6+).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { BookMeta, Canon, Character, Event, Explain, ImageLock, Place, RouteCollection, Scene } from '../src/lib/content/schema.ts';
import { checkBook, checkRefs } from '../src/lib/content/validate.ts';

const root = new URL('..', import.meta.url).pathname;
const json = (...p) => JSON.parse(readFileSync(join(root, ...p), 'utf8'));
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

Canon.parse(json('content', 'canon.json'));
const places = Object.fromEntries(z.array(Place).parse(json('content', 'places.json').places).map((p) => [p.id, p]));
const characters = Object.fromEntries(z.array(Character).parse(json('content', 'characters.json').characters).map((c) => [c.id, c]));

const images = existsSync(join(root, 'content', 'images.lock.json')) ? ImageLock.parse(json('content', 'images.lock.json')) : {};

const booksDir = join(root, 'content', 'books');
const only = process.argv.slice(2);
const ids = readdirSync(booksDir).filter((d) => existsSync(join(booksDir, d, 'book.json')) && (!only.length || only.includes(d)));
if (!ids.length) {
	console.error('Không tìm thấy sách nào để kiểm tra.');
	process.exit(1);
}

let bad = 0;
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
