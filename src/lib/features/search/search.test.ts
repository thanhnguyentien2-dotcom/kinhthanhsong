import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, normalize, parseRef, search } from './search.ts';
import type { BookBundle } from '#lib/content/schema.ts';

const bundle = {
	meta: { id: 'Exod', abbr: 'Xuất', hypotheses: [], acts: [] },
	events: [
		{ id: 'a', title: 'Bị áp bức ở Ai Cập', refs: [{ c: 1, v: [1, 22] }], summary: 'Dân bị bắt làm nô lệ.', places: { '*': 'goshen' }, characters: ['israel'] },
		{ id: 'b', title: 'Môi-se chào đời', refs: [{ c: 2, v: [1, 10] }], summary: 'Được công chúa nhận nuôi.', places: { '*': 'goshen' }, characters: ['moses'] },
		{ id: 'c', title: 'Vượt Biển Đỏ', refs: [{ c: 14 }], summary: 'Đi qua biển trên đất khô.', places: { south: 'suez', arabia: 'nuweiba' }, characters: ['moses', 'israel'] }
	],
	places: {
		goshen: { id: 'goshen', name: 'Gô-sen', aliases: ['Goshen'] },
		suez: { id: 'suez', name: 'Bờ đông vịnh Suez', aliases: [] },
		nuweiba: { id: 'nuweiba', name: 'Nuweiba', aliases: [] }
	},
	characters: {
		moses: { id: 'moses', name: 'Môi-se', aliases: ['Moses', 'Mô-sê'] },
		israel: { id: 'israel', name: 'Dân Y-sơ-ra-ên', aliases: [] }
	}
} as unknown as BookBundle;

const text = Array.from({ length: 14 }, () => Array.from({ length: 31 }, () => '…'));
const index = buildIndex(bundle, [{ id: 'Lev', name: 'Lê-vi Ký', ready: true }], text);

test('normalize bỏ dấu, đ và gạch nối', () => {
	assert.equal(normalize('Đức Giê-hô-va'), 'duc gie ho va');
	assert.equal(normalize('  Môi-se  '), 'moi se');
});

test('tìm không dấu và viết liền', () => {
	for (const q of ['moi se', 'Môi-se', 'moise', 'moses']) {
		const hits = search(index, q);
		assert.ok(hits.some((h) => h.kind === 'person' && h.title === 'Môi-se'), q);
	}
});

test('nhân vật dẫn tới sự kiện đầu tiên có mặt', () => {
	const hit = search(index, 'moi se').find((h) => h.kind === 'person');
	assert.equal(hit && 'event' in hit ? hit.event : -1, 1);
	assert.match(hit!.subtitle, /^2 sự kiện/);
});

test('tiêu đề khớp đầu được xếp trước', () => {
	const hits = search(index, 'vuot').filter((h) => h.kind === 'event');
	assert.equal(hits[0].title, 'Vượt Biển Đỏ');
});

test('tham chiếu câu mở đúng sự kiện', () => {
	assert.deepEqual(parseRef('14:5', text), { c: 14, v: 5 });
	assert.deepEqual(parseRef('Xuất 2', text), { c: 2, v: 1 });
	assert.equal(parseRef('99:1', text), null);
	const hit = search(index, '14:5')[0];
	assert.equal(hit.kind, 'verse');
	assert.equal('event' in hit && hit.event, 2);
});

test('tìm cả tên sách trong thư viện', () => {
	const hit = search(index, 'le vi').find((h) => h.kind === 'book');
	assert.equal(hit?.title, 'Lê-vi Ký');
});

test('truy vấn rỗng không trả gì', () => {
	assert.deepEqual(search(index, '   '), []);
});
