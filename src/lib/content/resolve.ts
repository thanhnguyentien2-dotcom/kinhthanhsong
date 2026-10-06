import type { BibleEvent, BookBundle, Place, Ref, RouteFeature } from './schema';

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

/** "Xh 14:1-31; 15:1" */
export function refLabel(abbr: string, refs: Ref[]): string {
	return `${abbr} ${refs.map((r) => (r.v ? `${r.c}:${r.v[0]}–${r.v[1]}` : `${r.c}`)).join('; ')}`;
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
