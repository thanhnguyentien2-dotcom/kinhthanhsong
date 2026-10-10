import type { BookBundle, BookLocale, Explain, Place, Character } from './schema.ts';
import { BASE_LOCALE, type Locale } from './locale.ts';

/**
 * Gói dữ liệu một sách theo ngôn ngữ: thay chữ của nội dung gốc bằng bản dịch, chỗ nào chưa dịch giữ nguyên.
 * Id, tọa độ, câu Kinh Thánh, cảnh vẽ không đổi, nên mọi thành phần dùng được bản đã dịch như bản gốc.
 * Tên gốc được giữ lại làm tên phụ (aliases) để tìm kiếm bằng cả hai ngôn ngữ.
 */
const cache = new WeakMap<BookBundle, Map<Locale, BookBundle>>();

export function localize(b: BookBundle, locale: Locale): BookBundle {
	const loc = b.locales[locale];
	if (locale === BASE_LOCALE || !loc) return b;
	let per = cache.get(b);
	if (!per) cache.set(b, (per = new Map()));
	const hit = per.get(locale);
	if (hit) return hit;

	const m = loc.meta;
	const out: BookBundle = {
		...b,
		meta: {
			...b.meta,
			title: m?.title ?? b.meta.title,
			shortTitle: m?.shortTitle ?? b.meta.shortTitle,
			abbr: m?.abbr ?? b.meta.abbr,
			intro: m?.intro ?? b.meta.intro,
			hypotheses: b.meta.hypotheses.map((h) => ({ ...h, ...m?.hypotheses[h.id] })),
			acts: b.meta.acts.map((a) => ({ ...a, title: m?.acts[a.id] ?? a.title }))
		},
		events: b.events.map((e) => ({ ...e, ...loc.events[e.id] })),
		places: mapValues(b.places, (p, id): Place => {
			const t = loc.places[id];
			return t ? { ...p, name: t.name, note: t.note ?? p.note, aliases: uniq([...t.aliases, p.name, ...p.aliases]) } : p;
		}),
		characters: mapValues(b.characters, (c, id): Character => {
			const t = loc.characters[id];
			return t ? { ...c, name: t.name, summary: t.summary, aliases: uniq([...t.aliases, c.name, ...c.aliases]) } : c;
		}),
		scenes: mapValues(b.scenes, (s, id) => ({ ...s, alt: loc.scenes[id]?.alt ?? s.alt })),
		explain: mapValues(b.explain, (ex, id) => localizeExplain(ex, loc.explain[id]))
	};
	per.set(locale, out);
	return out;
}

function localizeExplain(ex: Explain, t: BookLocale['explain'][string] | undefined): Explain {
	if (!t) return ex;
	return {
		steps: ex.steps.map((st, i) => {
			const s = t.steps[i];
			if (!s) return st;
			return {
				...st,
				caption: s.caption,
				labels: st.labels.map((l, k) => ({ ...l, text: s.labels?.[k] ?? l.text })),
				card: st.card && {
					...st.card,
					kicker: s.card?.kicker ?? st.card.kicker,
					title: s.card?.title ?? st.card.title,
					points: st.card.points.map((p, k) => ({ k: s.card?.points[k]?.k ?? p.k, t: s.card?.points[k]?.t ?? p.t }))
				},
				model: st.model && {
					...st.model,
					tags: st.model.tags.map((g, k) => ({ ...g, text: s.tags?.[k] ?? g.text })),
					ref: s.ref ?? st.model.ref
				}
			};
		})
	};
}

const mapValues = <T, U>(rec: Record<string, T>, f: (v: T, k: string) => U): Record<string, U> =>
	Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, f(v, k)]));
const uniq = (xs: string[]) => [...new Set(xs)];
