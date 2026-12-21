import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anchorOf, fromQuery, toUrl, nearestVerse, validate } from './persist.ts';
import type { BookBundle } from '#lib/content/schema.ts';

const bundle = { meta: { id: 'Exod', hypotheses: [{ id: 'south', default: true }] }, events: [{ id: 'a' }, { id: 'b' }] } as unknown as BookBundle;

test('anchorOf needs both c and v as positive integers', () => {
	assert.deepEqual(anchorOf({ c: 14, v: 21 }), { c: 14, v: 21 });
	assert.equal(anchorOf({ c: 14 }), null);
	assert.equal(anchorOf({ v: 3 }), null);
	assert.equal(anchorOf({ c: 0, v: 1 }), null);
	assert.equal(anchorOf({ c: 1.5, v: 1 }), null);
	assert.equal(anchorOf({ c: '14', v: '21' }), null);
	assert.equal(anchorOf(null), null);
});

test('validate keeps c/v from new data', () => {
	assert.deepEqual(validate(bundle, { e: 'b', h: 'south', c: 14, v: 21 }), { e: 'b', h: 'south', c: 14, v: 21 });
});

test('validate stays compatible with old data lacking c/v', () => {
	assert.deepEqual(validate(bundle, { e: 'a', r: 2 }), { e: 'a', r: 2 });
	assert.deepEqual(validate(bundle, {}), {});
});

test('validate drops junk and half anchors', () => {
	assert.deepEqual(validate(bundle, { e: 'zzz', h: 'nope', r: 9, c: 3 }), {});
	assert.deepEqual(validate(bundle, { e: 'a', c: -1, v: 2 } as never), { e: 'a' });
});

test('nearestVerse clamps to verses the translation has', () => {
	assert.equal(nearestVerse(31, 21), 21);
	assert.equal(nearestVerse(20, 21), 20);
	assert.equal(nearestVerse(20, 0), 1);
	assert.equal(nearestVerse(0, 5), 0);
});

const b2 = { meta: { id: 'Exod', hypotheses: [{ id: 'south', default: true }, { id: 'arabia' }] }, events: [{ id: 'a', refs: [{ c: 1, v: [1, 5] }] }, { id: 'b', refs: [{ c: 14, v: [1, 31] }] }] } as unknown as BookBundle;

test('toUrl writes ?at= for a verse inside the event, not for its first verse', () => {
	assert.equal(toUrl(b2, { e: 'b', h: 'south', c: 14, v: 21 }, null, true), '/Exod/b?at=14:21');
	assert.equal(toUrl(b2, { e: 'b', h: 'arabia', c: 14, v: 21 }, null, true), '/Exod/b?h=arabia&at=14:21');
	assert.equal(toUrl(b2, { e: 'b', c: 14, v: 1 }, null, true), '/Exod/b');
	assert.equal(toUrl(b2, { e: 'b', c: 14, v: 21 }), '/Exod/b');
});

test('fromQuery reads ?at= and ?h= for history entries', () => {
	assert.deepEqual(fromQuery(b2, '?h=arabia&at=14:21'), { h: 'arabia', c: 14, v: 21 });
	assert.deepEqual(fromQuery(b2, '?at=junk'), {});
});
