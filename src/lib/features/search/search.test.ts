import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, normalize, parseRef, search } from './search.ts';
import type { BookBundle } from '#lib/content/schema.ts';

const bundle = {
	meta: { id: 'Exod', abbr: 'Xuất', hypotheses: [], acts: [] },
	events: [
		{ id: 'a', title: 'Bị áp bức ở Ai Cập', refs: [{ c: 1, v: [1, 22] }], summary: 'Dân bị bắt làm nô lệ.', places: { '*': 'goshen' }, characters: ['israel'] },
		{ id: 'b', title: 'Môi-se chào đời', refs: [{ c: 2, v: [1, 10] }], summary: 'Được công chúa nhận nuôi.', places: { '*': 'goshen' }, characters: ['moses'] },
		{ id: 'c', title: 'Vượt Biển Đỏ', refs: [{ c: 14 }], summary: 'Đi qua biển trên đất khô.', places: { south: 'suez', arabia: 'nuweiba' }, characters: ['moses', 'israel'] },
		{ id: 'd', title: 'Môi-se được gọi', refs: [{ c: 3 }], summary: '', places: {}, characters: [] }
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
const index = buildIndex(bundle, [
	{ id: 'Exod', name: 'Xuất Ê-díp-tô Ký', englishName: 'Exodus', abbr: 'Xuất', ready: true },
	{ id: 'Lev', name: 'Lê-vi Ký', englishName: 'Leviticus', abbr: 'Lê', ready: true },
	{ id: 'John', name: 'Giăng', abbr: 'Gi', ready: false },
	{ id: '1John', name: 'I Giăng', englishName: '1 John', ready: false },
	{ id: 'Joel', name: 'Giô-ên', abbr: 'Gi', ready: false },
	{ id: 'Jonah', name: 'Giô-na', abbr: 'Gi', ready: false }
], text);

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
	assert.deepEqual(parseRef('14:5', index), { c: 14, v: 5 });
	assert.deepEqual(parseRef('Xuất 2', index), { c: 2, v: 1 });
	assert.equal(parseRef('99:1', index), null);
	const hit = search(index, '14:5')[0];
	assert.equal(hit.kind, 'verse');
	assert.equal('event' in hit && hit.event, 2);
});

test('tham chiếu không có tên sách hoặc đúng sách hiện tại', () => {
	for (const q of ['3:16', 'Xuất 14:5', 'Xuat 14', 'Xuất Ê-díp-tô Ký 14:5', 'Exodus 14:5']) {
		const hit = search(index, q)[0];
		assert.ok(hit.kind === 'verse', q);
		assert.equal(hit.title, q === '3:16' ? 'Xuất 3:16' : q === 'Xuat 14' ? 'Xuất 14:1' : 'Xuất 14:5');
	}
});

test('Giăng 3:16 đứng đầu và không trả câu trong Xuất', () => {
	for (const q of ['Giăng 3:16', 'giang 3:16', 'John 3:16']) {
		const hits = search(index, q);
		const hit = hits[0];
		assert.ok(hit.kind === 'reference', q);
		assert.deepEqual([hit.book, hit.c, hit.v, hit.title], ['John', 3, 16, 'Giăng 3:16']);
		assert.ok(!hits.some((h) => h.kind === 'verse'), q);
	}
});

test('sách khác dùng giới hạn riêng, tên lạ không dẫn tới sách hiện tại', () => {
	const hit = search(index, 'Leviticus 20')[0];
	assert.ok(hit.kind === 'reference');
	assert.deepEqual([hit.book, hit.c, hit.v], ['Lev', 20, 1]);
	assert.equal(parseRef('1 John 3:16', index)?.target?.id, '1John');
	for (const q of ['Unknown 3:16', 'Giăng 0:1', 'John 3:0', 'Xuất 3:32']) {
		assert.equal(parseRef(q, index), null, q);
	}
});

test('tìm cả tên sách trong thư viện', () => {
	const hit = search(index, 'le vi').find((h) => h.kind === 'book');
	assert.equal(hit?.title, 'Lê-vi Ký');
});

test('truy vấn rỗng không trả gì', () => {
	assert.deepEqual(search(index, '   '), []);
});

test('sách đánh số gõ bằng chữ số, không cần khoảng trắng', () => {
	assert.equal(parseRef('1 Giăng 3:16', index)?.target?.id, '1John');
	assert.equal(parseRef('1 giang 3:16', index)?.target?.id, '1John');
	assert.equal(parseRef('Giăng3:16', index)?.target?.id, 'John');
	assert.deepEqual(parseRef('Xuất14:5', index), { c: 14, v: 5 });
});

test('khóa trùng giữa hai sách thì không đoán', () => {
	assert.equal(parseRef('Gi 1:1', index), null);
	assert.equal(parseRef('Giô-na 1:1', index)?.target?.id, 'Jonah');
});

test('kết quả sang sách khác có dòng phụ là hành động', () => {
	const hit = search(index, 'Giăng 3:16')[0];
	assert.equal(hit.subtitle, 'Mở câu này');
});
