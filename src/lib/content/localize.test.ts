import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localize } from './localize.ts';
import type { BookBundle } from './schema.ts';

const base = {
	meta: {
		id: 'Exod', title: 'Xuất Ê-díp-tô Ký', shortTitle: 'Xuất Hành', abbr: 'Xuất', intro: 'Gốc',
		hypotheses: [{ id: 'south', label: 'Tuyến phía nam', description: 'Mô tả' }],
		acts: [{ id: 'called', title: 'Môi-se được gọi', start: 'a' }, { id: 'plagues', title: 'Mười tai vạ', start: 'b' }]
	},
	events: [
		{ id: 'a', title: 'Bụi gai cháy', summary: 'Tóm tắt', refs: [{ c: 3 }], places: { '*': 'horeb' }, characters: ['moses'] },
		{ id: 'b', title: 'Chưa dịch', summary: 'Giữ nguyên', refs: [{ c: 7 }], places: { '*': 'horeb' }, characters: [] }
	],
	places: { horeb: { id: 'horeb', name: 'Núi Hô-rếp', aliases: ['Hô-rếp'], note: 'Ghi chú' } },
	characters: { moses: { id: 'moses', name: 'Môi-se', aliases: ['Môsê'], summary: 'Người dẫn dắt' } },
	scenes: { bush: { alt: 'Mô tả cảnh', items: [] } },
	explain: {
		a: {
			steps: [
				{
					caption: 'Bước một',
					labels: [{ x: 1, y: 2, text: 'Nhãn', anchor: 'middle' }],
					card: { title: 'Thẻ', points: [{ k: 'D', t: 'Dầu' }] },
					items: [],
					base: false
				}
			]
		}
	},
	routes: [],
	images: {},
	locales: {
		en: {
			meta: { title: 'Exodus', abbr: 'Exod', hypotheses: { south: { label: 'Southern route', description: 'Desc' } }, acts: { called: 'Moses is called' } },
			events: { a: { title: 'The burning bush', summary: 'Summary' } },
			places: { horeb: { name: 'Mount Horeb', aliases: [] } },
			characters: { moses: { name: 'Moses', aliases: [], summary: 'The leader' } },
			scenes: { bush: { alt: 'Scene description' } },
			explain: { a: { steps: [{ caption: 'Step one', labels: ['Label'], card: { title: 'Card', points: [{ k: 'O', t: 'Oil' }] } }] } }
		}
	}
} as unknown as BookBundle;

test('ngôn ngữ gốc trả lại đúng gói ban đầu', () => {
	assert.equal(localize(base, 'vi'), base);
});

test('thay chữ bằng bản dịch, chỗ chưa dịch giữ bản gốc', () => {
	const en = localize(base, 'en');
	assert.equal(en.meta.title, 'Exodus');
	assert.equal(en.meta.shortTitle, 'Xuất Hành');
	assert.equal(en.meta.abbr, 'Exod');
	assert.equal(en.meta.hypotheses[0].label, 'Southern route');
	assert.deepEqual(en.meta.acts.map((a) => a.title), ['Moses is called', 'Mười tai vạ']);
	assert.equal(en.events[0].title, 'The burning bush');
	assert.deepEqual(en.events[0].refs, base.events[0].refs);
	assert.equal(en.events[1].title, 'Chưa dịch');
	assert.equal(en.scenes.bush.alt, 'Scene description');
});

test('tên gốc thành tên phụ để tìm bằng cả hai ngôn ngữ', () => {
	const en = localize(base, 'en');
	assert.equal(en.places.horeb.name, 'Mount Horeb');
	assert.equal(en.places.horeb.note, 'Ghi chú');
	assert.deepEqual(en.places.horeb.aliases, ['Núi Hô-rếp', 'Hô-rếp']);
	assert.deepEqual(en.characters.moses.aliases, ['Môi-se', 'Môsê']);
});

test('bước Chi tiết: thay chữ, giữ tọa độ nhãn', () => {
	const st = localize(base, 'en').explain.a.steps[0];
	assert.equal(st.caption, 'Step one');
	assert.deepEqual(st.labels[0], { x: 1, y: 2, text: 'Label', anchor: 'middle' });
	assert.deepEqual(st.card?.points, [{ k: 'O', t: 'Oil' }]);
});

test('kết quả được ghi nhớ theo ngôn ngữ', () => {
	assert.equal(localize(base, 'en'), localize(base, 'en'));
});
