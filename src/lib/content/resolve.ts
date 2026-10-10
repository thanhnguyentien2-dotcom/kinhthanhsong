import type { Act, BibleEvent, BookBundle, Place, Ref, RouteFeature } from './schema';

/** Địa điểm và đoạn đường của một sự kiện theo giả thuyết đang chọn. */
export function placeOf(b: BookBundle, e: BibleEvent, h: string): Place | undefined {
	const id = e.places[h] ?? e.places['*'];
	return id ? b.places[id] : undefined;
}

export function routeOf(b: BookBundle, e: BibleEvent, h: string): RouteFeature | undefined {
	return (
		b.routes.find((r) => r.properties.event === e.id && r.properties.hypothesis === h) ??
		b.routes.find((r) => r.properties.event === e.id && r.properties.hypothesis === '*')
	);
}

export const refContains = (r: Ref, c: number, v: number) =>
	r.c === c && (!r.v || (v >= r.v[0] && v <= r.v[1]));

/** "Xh 14:1–31; 15:1"; các chương nguyên vẹn liền nhau gộp lại: "Xh 35–39". */
export function refLabel(abbr: string, refs: Ref[]): string {
	const parts: string[] = [];
	for (let i = 0; i < refs.length; i++) {
		const r = refs[i];
		if (r.v) {
			parts.push(`${r.c}:${r.v[0]}–${r.v[1]}`);
			continue;
		}
		let j = i;
		while (j + 1 < refs.length && !refs[j + 1].v && refs[j + 1].c === refs[j].c + 1) j++;
		parts.push(j > i ? `${r.c}–${refs[j].c}` : `${r.c}`);
		i = j;
	}
	return `${abbr} ${parts.join('; ')}`;
}

/** Bảng tra câu → chỉ số sự kiện, để chạm/cuộn văn bản thì bản đồ đi theo. */
export function verseIndex(events: BibleEvent[], text: string[][]): (number | -1)[][] {
	const table = text.map((ch) => ch.map(() => -1 as number));
	events.forEach((e, i) => {
		for (const r of e.refs) {
			const ch = table[r.c - 1];
			const [a, z] = r.v ?? [1, ch.length];
			for (let v = a; v <= z; v++) if (ch[v - 1] === -1) ch[v - 1] = i;
		}
	});
	return table;
}

/** Một hồi với phạm vi sự kiện [from, to] (gồm cả hai đầu). */
export type ActRange = { act: Act; from: number; to: number };

export function actRanges(b: BookBundle): ActRange[] {
	const starts = b.meta.acts.map((a) => b.events.findIndex((e) => e.id === a.start));
	return b.meta.acts.map((act, i) => ({ act, from: starts[i], to: (starts[i + 1] ?? b.events.length) - 1 }));
}
