import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anchorOf, nearestVerse, validate } from './persist.ts';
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
