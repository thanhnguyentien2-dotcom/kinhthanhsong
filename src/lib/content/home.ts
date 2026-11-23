import { availableBookIds, canon, loadBook } from './loader.ts';
import { localize } from './localize.ts';
import { LOCALES, type Locale } from './locale.ts';
import type { BookBundle } from './schema.ts';

/** Shared catalog for the app and the offline, single-file demo. */
export async function loadHome() {
	const ready = new Set(availableBookIds());
	const bundles = (await Promise.all(canon.books.filter(b => ready.has(b.id)).map(b => loadBook(b.id)))).filter((b): b is BookBundle => b !== null);
	const featured = bundles.map(bundle => {
		const b = canon.books.find(b => b.id === bundle.meta.id)!;
		const per = <T>(f: (x: BookBundle) => T) => Object.fromEntries(LOCALES.map(l => [l,f(localize(bundle,l))])) as Record<Locale,T>;
		const preferred = bundle.events.find(e => ['ex-red-sea','mt-birth','mt-resurrection'].includes(e.id))?.scene;
		const cover = preferred && bundle.scenes[preferred] ? [preferred,bundle.scenes[preferred]] as const : Object.entries(bundle.scenes).sort((a,b) => b[1].items.length-a[1].items.length)[0];
		return { id:b.id, name:b.name, testament:b.testament, intro:per(x => x.meta.intro), events:bundle.events.map((e,i) => ({id:e.id,title:per(x=>x.events[i].title)})), journey:bundle.routes.length>0, cover:cover ? {id:cover[0],scene:cover[1]} : null };
	});
	return {
		featured, atlas:bundles[0] ?? null,
		groups:canon.groups.map(g => {const books=canon.books.filter(b=>b.group===g.id);return {id:g.id,name:g.name,testament:books[0]?.testament??'OT',books:books.map(b=>({id:b.id,name:b.name,ready:ready.has(b.id)}))};})
	};
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;
