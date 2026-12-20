import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPANION_DEFAULT, MOMENTS, momentAt, parseCompanion } from './moments.ts';

test('companion is off by default and only a stored boolean changes it', () => {
	assert.equal(COMPANION_DEFAULT, false);
	assert.equal(parseCompanion(undefined), false);
	assert.equal(parseCompanion('true'), false);
	assert.equal(parseCompanion(1), false);
	assert.equal(parseCompanion(true), true);
	assert.equal(parseCompanion(false), false);
});

test('momentAt finds seeded moments by book, chapter and verse range', () => {
	assert.equal(momentAt('Matt', 6, 26)?.kind, 'sparrows');
	assert.equal(momentAt('Luke', 15, 5)?.kind, 'shepherd');
	assert.equal(momentAt('Luke', 15, 6)?.kind, 'shepherd');
	assert.equal(momentAt('Gen', 7, 9)?.kind, 'doves');
	assert.equal(momentAt('Exod', 14, 22)?.kind, 'wave');
});

test('momentAt returns nothing outside a range or for other chapters and books', () => {
	assert.equal(momentAt('Luke', 15, 7), undefined);
	assert.equal(momentAt('Luke', 14, 5), undefined);
	assert.equal(momentAt('Ps', 23, 1), undefined);
});

test('moments are well formed', () => {
	for (const m of MOMENTS) assert.ok(m.c >= 1 && m.from >= 1 && m.to >= m.from, `${m.book} ${m.c}:${m.from}`);
});
