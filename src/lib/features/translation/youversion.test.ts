import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseChapterHtml, USFM } from './youversion.ts';

// Rút gọn từ định dạng thật của /passages/EXO.14?format=html.
const html =
	'<div><div class="p"><span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>Then the <span class="nd">Lord</span> said to Moses, ' +
	'<span class="yv-v" v="2"></span><span class="yv-vlbl">2</span>“Tell the Israelites &amp; camp.</div>' +
	'<div class="p">So this is what the Israelites did.</div>' +
	'<div class="s1">The Parting of the Sea</div>' +
	'<div class="p"><span class="yv-v" v="4"></span><span class="yv-vlbl">4</span>And I will harden&nbsp;Pharaoh’s heart.</div></div>';

test('tách câu theo mốc yv-v, bỏ số câu hiển thị và tiêu đề', () => {
	const v = parseChapterHtml(html);
	assert.equal(v.length, 4);
	assert.equal(v[0], 'Then the Lord said to Moses,');
	// Đoạn văn tiếp theo không có mốc mới vẫn thuộc câu trước.
	assert.equal(v[1], '“Tell the Israelites & camp. So this is what the Israelites did.');
	assert.equal(v[2], '', 'câu bản dịch không có thành chuỗi rỗng');
	assert.equal(v[3], 'And I will harden Pharaoh’s heart.');
});

test('thẻ trong dòng không chèn dấu cách trước dấu câu', () => {
	const v = parseChapterHtml('<div class="p"><span class="yv-v" v="1"></span>I am the <span class="nd">Lord</span>.”</div>');
	assert.equal(v[0], 'I am the Lord.”');
});

test('mã USFM đủ 66 sách', () => {
	assert.equal(Object.keys(USFM).length, 66);
	assert.equal(USFM.Exod, 'EXO');
});
