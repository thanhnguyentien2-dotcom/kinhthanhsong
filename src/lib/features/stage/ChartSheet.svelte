<script lang="ts">
	import { tick, untrack, type ComponentProps } from 'svelte';
	import MapView from './MapView.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { actRanges, placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { prefersReducedMotion, type Journey } from '#lib/engine/journey.svelte.ts';

	/**
	 * Tờ hải đồ: tấm bản đồ toàn màn, là lớp XEM TRƯỚC. Ghim, thước theo hồi, danh sách và "Tự chạy"
	 * chỉ đổi `preview`; chỉ nút "Đọc từ đây" mới dời chỗ đọc (`reading`) qua onread.
	 * Giả thuyết tuyến đường dùng chung: đổi ở đây là đổi cho cả trang đọc.
	 * Bảng điều khiển là cột đặc bên trái, không nổi trên bản đồ; luôn ghi riêng "Đang đọc" và "Đang xem".
	 */
	type MapProps = ComponentProps<typeof MapView>;
	let {
		open = $bindable(false),
		bundle,
		reading,
		preview,
		readingLabel,
		basemap,
		workerUrl,
		onread
	}: {
		open?: boolean;
		bundle: BookBundle;
		/** Journey đang đọc: chỉ đọc ở đây (trừ giả thuyết dùng chung). */
		reading: Journey;
		/** Journey xem trước: toàn quyền của tờ hải đồ. */
		preview: Journey;
		/** Chữ cho "Đang đọc: …", vd "Xuất 14:21". */
		readingLabel: string;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		onread: (event: number) => void;
	} = $props();

	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	const total = $derived(bundle.events.length);
	const hyps = $derived(bundle.meta.hypotheses);
	const hyp = $derived(hyps.find((h) => h.id === preview.hypothesis) ?? hyps[0]);
	const idx = $derived(preview.index);
	const ev = $derived(bundle.events[idx]);
	const place = $derived(placeOf(bundle, ev, preview.hypothesis));
	const scene = $derived(ev.scene ? bundle.scenes[ev.scene] : undefined);
	const groups = $derived.by(() => {
		const acts = actRanges(bundle).filter((a) => a.from >= 0);
		const out: { key: string; n: number; title: string; from: number; to: number }[] = [];
		if (!acts.length || acts[0].from > 0) out.push({ key: 'pre', n: 0, title: '', from: 0, to: (acts[0]?.from ?? total) - 1 });
		acts.forEach((a, k) => out.push({ key: a.act.id, n: k + 1, title: a.act.title, from: a.from, to: a.to }));
		return out;
	});
	const actNow = $derived(groups.find((g) => idx >= g.from && idx <= g.to));
	const same = $derived(idx === reading.index);
	let listOpen = $state(false);

	// Mở tờ: xem trước bắt đầu ở chỗ đang đọc, cùng giả thuyết. Gấp lại: dừng tự chạy.
	let was = false;
	$effect(() => {
		if (open && !was) {
			untrack(() => {
				preview.stop();
				preview.hypothesis = reading.hypothesis;
				preview.set(reading.index);
				listOpen = false;
			});
		} else if (!open && was) untrack(() => preview.stop());
		was = open;
	});

	function setHyp(id: string) {
		preview.hypothesis = id;
		reading.hypothesis = id;
	}
	const look = (i: number) => preview.goto(i);
	/** Chạm ghim: các sự kiện cùng một nơi thì chạm lần nữa sẽ sang sự kiện kế tiếp ở nơi đó. */
	function onPlace(id: string) {
		const here = bundle.events.flatMap((e, i) => (placeOf(bundle, e, preview.hypothesis)?.id === id ? [i] : []));
		if (!here.length) return;
		const at = here.indexOf(preview.index);
		look(here[(at + 1) % here.length]);
	}
	const read = () => {
		preview.stop();
		onread(preview.index);
	};

	// Hàng đang xem luôn nằm trong tầm nhìn của danh sách (khi tự chạy, danh sách đi theo).
	let list = $state<HTMLElement>();
	$effect(() => {
		const i = idx;
		void listOpen;
		tick().then(() => list?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }));
	});
	function rowKeys(e: KeyboardEvent) {
		const el = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
		if (!el || e.metaKey || e.ctrlKey || e.altKey) return;
		const i = +el.dataset.i!;
		const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : -1;
		if (to < 0) return;
		e.preventDefault();
		e.stopPropagation();
		list?.querySelector<HTMLElement>(`[data-i="${Math.min(Math.max(to, 0), total - 1)}"]`)?.focus();
	}
	/** Dòng đọc cho trình đọc màn hình khi người dùng tự đổi cảnh xem (không đọc liên tục lúc tự chạy). */
	const announce = $derived(preview.playing ? '' : t('chartViewing', { n: idx + 1, m: total }) + ': ' + ev.title);
	const certLabel = (c?: string) => (c === 'low' ? t('guess') : c === 'region' ? t('certRegion').toLowerCase() : '');
</script>

<Sheet bind:open side="screen" label={t('chartTitle')}>
	{#snippet children({ close })}
		<div class="chart">
			<header class="bar">
				<button type="button" class="fold" onclick={close} aria-label={t('chartFold')}>
					<Icon name="chevron-left" size={18} /><span>{t('chartFold')}</span>
				</button>
				<span class="sep" aria-hidden="true"></span>
				<h2>{t('chartTitle')}<span class="book">{bundle.meta.title}</span></h2>
				<span class="grow"></span>
				<p class="stat read"><i aria-hidden="true"></i>{t('chartReading', { r: readingLabel })}</p>
				<p class="stat view"><i aria-hidden="true"></i>{t('chartViewing', { n: idx + 1, m: total })}</p>
			</header>

			<div class="main">
				<aside class="panel" class:listing={listOpen}>
					<p class="sr-only" role="status" aria-live="polite">{announce}</p>
					<div class="ruler" role="group" aria-label={t('chartEvents')}>
						{#each groups as g (g.key)}
							{@const here = idx >= g.from && idx <= g.to}
							<button type="button" style:flex={g.to - g.from + 1} class="seg" class:done={g.to < idx} class:now={here} aria-label={g.title ? t('actHoiTitle', { i: ROMAN[g.n - 1] ?? g.n, t: g.title }) : t('chartEvents')} aria-current={here ? 'true' : undefined} onclick={() => look(g.from)}>
								<span class="bar-in">
									{#if here}<i style:left="{((idx - g.from + 0.5) / (g.to - g.from + 1)) * 100}%"></i>{/if}
									{#if reading.index >= g.from && reading.index <= g.to}<u style:left="{((reading.index - g.from + 0.5) / (g.to - g.from + 1)) * 100}%"></u>{/if}
								</span>
							</button>
						{/each}
					</div>
					<div class="card">
						<p class="kick">{[t('chartViewing', { n: idx + 1, m: total }), actNow?.n ? t('actHoi', { i: ROMAN[actNow.n - 1] ?? actNow.n }) : ''].filter(Boolean).join(' · ')}</p>
						<div class="head">
							{#if scene && ev.scene}
								<div class="plate" aria-hidden="true">
									{#key ev.scene}<Sketch {scene} id={ev.scene} t={1} boilFps={0} />{/key}
								</div>
							{/if}
							<div class="who">
								{#key ev.id}<h3 class="swap">{ev.title}</h3>{/key}
								<p class="meta">{refLabel(bundle.meta.abbr, ev.refs)}</p>
								{#if place}<p class="meta">{place.name}{#if certLabel(place.certainty)} <span class="cert">{certLabel(place.certainty)}</span>{/if}</p>{/if}
							</div>
						</div>
						<div class="acts">
							<button type="button" class="ic" onclick={() => look(idx - 1)} disabled={idx === 0} aria-label={t('chartPrev')}><Icon name="chevron-left" size={20} /></button>
							<button type="button" class="go" onclick={read}>{t('readFromHere')}</button>
							<button type="button" class="ic" onclick={() => look(idx + 1)} disabled={idx >= total - 1} aria-label={t('chartNext')}><Icon name="chevron-right" size={20} /></button>
						</div>
						<p class="note">{same ? t('chartNoteSame') : t('chartNote', { r: readingLabel })}</p>
					</div>

					{#if hyps.length > 1}
						<div class="routes">
							<p class="kick mute">{t('chartRouteHyp')}</p>
							<Segmented label={t('chartRouteHyp')} options={hyps.map((h) => ({ value: h.id, label: h.label }))} value={hyp.id} onchange={setHyp} full />
							<p class="note">{hyp.description}</p>
						</div>
					{/if}

					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="list" id="chart-list" class:open={listOpen} bind:this={list} role="group" aria-label={t('chartEvents')} onkeydown={rowKeys}>
						{#each groups as g (g.key)}
							{#if g.title}<p class="kick mute grp">{t('actHoiTitle', { i: ROMAN[g.n - 1] ?? g.n, t: g.title })}</p>{/if}
							{#each bundle.events.slice(g.from, g.to + 1) as e, k (e.id)}
								{@const i = g.from + k}
								{@const pl = placeOf(bundle, e, preview.hypothesis)}
								<button
									type="button"
									class="row"
									class:viewing={i === idx}
									class:reading={i === reading.index}
									data-i={i}
									tabindex={i === idx ? 0 : -1}
									aria-current={i === idx ? 'true' : undefined}
									onclick={() => {
										look(i);
										listOpen = false;
									}}
								>
									<span class="n">{i + 1}</span>
									<span class="t"><b>{e.title}</b><span class="s">{refLabel(bundle.meta.abbr, e.refs)}{pl ? ` · ${pl.name}` : ''}</span></span>
									{#if i === idx}<span class="tag v">{t('viewingBadge')}</span>{:else if i === reading.index}<span class="tag r">{t('readingBadge')}</span>{/if}
								</button>
							{/each}
						{/each}
					</div>

					<div class="foot">
						<button type="button" class="tool" aria-pressed={preview.playing} onclick={() => preview.toggle()}>
							<Icon name={preview.playing ? 'pause' : 'play'} size={18} fill={!preview.playing} stroke={preview.playing ? 2.2 : 0} />
							{preview.playing ? t('chartPause') : t('chartPlay')}
						</button>
						<button type="button" class="tool list-btn" aria-expanded={listOpen} aria-controls="chart-list" onclick={() => (listOpen = !listOpen)}>
							<Icon name="list" size={18} />{t('chartList')}
						</button>
					</div>
				</aside>

				<div class="chart-map">
					<MapView {bundle} journey={preview} {basemap} {workerUrl} terrain={false} pitch={0} overview onplace={onPlace} readingIndex={reading.index} />
				</div>
			</div>
		</div>
	{/snippet}
</Sheet>

<style>
	.chart { --tek: var(--accent); display: flex; flex-direction: column; height: 100%; min-height: 0; background: var(--surface); }
	.bar { display: flex; align-items: center; flex: none; gap: 10px; height: 48px; padding: 0 20px 0 8px; border-bottom: 1px solid var(--border-strong); background: var(--surface); }
	.fold { display: inline-flex; min-width: 44px; justify-content: center; align-items: center; gap: 2px; min-height: 44px; padding: 0 12px 0 6px; border: 0; border-radius: 3px; background: none; color: var(--text); font: 600 0.875rem var(--font-ui); cursor: pointer; }
	.fold:hover span { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
	.sep { width: 1px; height: 20px; background: var(--border-strong); }
	h2 { min-width: 0; margin: 0 0 0 4px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 600 1rem/1.3 var(--font-serif); }
	h2 .book { margin-left: 0.5em; font-weight: 400; color: var(--text-2); }
	h2 .book::before { content: '·'; margin-right: 0.5em; }
	.grow { flex: 1; }
	.stat { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; text-overflow: ellipsis; margin: 0; font: 500 0.8125rem/1.4 var(--font-ui); color: var(--text-2); white-space: nowrap; }
	.stat i { flex: none; width: 10px; height: 10px; border-radius: 50%; }
	.stat.read i { background: var(--fire); }
	.stat.view { margin-left: 14px; color: var(--tek); font-weight: 600; }
	.stat.view i { border: 2px solid var(--tek); }

	.main { display: grid; flex: 1; min-height: 0; grid-template-columns: 380px minmax(0, 1fr); }
	.panel { display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--border-strong); background: var(--surface); }
	.card { flex: none; padding: 18px 20px; border-bottom: 1px solid var(--border-strong); background: var(--surface-2); }
	.kick { margin: 0; font: 600 0.6875rem/1.5 var(--font-ui); letter-spacing: 0.14em; text-transform: uppercase; color: var(--tek); }
	.kick.mute { color: var(--text-2); }
	.head { display: flex; gap: 14px; margin-top: 10px; }
	.plate { position: relative; flex: none; width: 124px; height: 93px; overflow: hidden; border: 1px solid var(--border-strong); border-radius: 3px; background: var(--paper); }
	.plate :global(svg) { display: block; width: 100%; height: 100%; }
	.who { min-width: 0; }
	h3 { margin: 0; font: 600 1.375rem/1.25 var(--font-serif); text-wrap: balance; }
	.meta { margin: 4px 0 0; font: 400 0.8125rem/1.45 var(--font-ui); color: var(--text-2); }
	.cert { margin-left: 0.4em; font-style: italic; color: var(--rubric); }
	.acts { display: flex; gap: 8px; margin-top: 14px; }
	.go { flex: 1; min-height: 46px; border: 1px solid var(--text); border-radius: 3px; background: var(--text); color: var(--surface); font: 600 0.9375rem var(--font-ui); cursor: pointer; }
	.go:hover { background: color-mix(in srgb, var(--text) 86%, var(--fire)); }
	.ic { display: grid; place-items: center; flex: none; width: 46px; min-height: 46px; border: 1px solid var(--border-strong); border-radius: 3px; background: var(--surface); color: var(--text); cursor: pointer; }
	.ic:hover:not(:disabled) { border-color: var(--text); }
	.ic:disabled { opacity: 0.35; cursor: default; }
	.note { margin: 10px 0 0; font: italic 400 0.8125rem/1.5 var(--font-serif); color: var(--text-2); text-wrap: pretty; }
	.routes { flex: none; padding: 14px 20px 12px; border-bottom: 1px solid var(--border); }
	.routes .kick { margin-bottom: 8px; }
	.routes .note { margin-top: 8px; }

	.list { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 8px; scrollbar-width: thin; }
	.grp { padding: 14px 20px 6px; }
	.row { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 6px 20px; border: 0; border-left: 3px solid transparent; background: none; color: var(--text); text-align: left; cursor: pointer; }
	.row:hover { background: var(--surface-2); }
	.row:focus-visible { outline: 2px solid var(--text); outline-offset: -2px; }
	.row .n { flex: none; width: 1.7em; font: 600 0.75rem/1 var(--font-ui); letter-spacing: 0.04em; font-variant-numeric: tabular-nums; color: var(--text-2); text-align: right; }
	.row .t { display: flex; flex: 1; flex-direction: column; min-width: 0; }
	.row b { font: 600 1rem/1.3 var(--font-serif); }
	.row .s { font: 400 0.75rem/1.45 var(--font-ui); color: var(--text-2); }
	.row.reading { background: color-mix(in srgb, var(--fire) 12%, transparent); }
	.row.reading .n { color: var(--fire-text); }
	.row.viewing { border-left-color: var(--tek); background: var(--accent-soft); }
	.row.viewing .n { color: var(--tek); }
	.tag { flex: none; font: 600 0.6875rem/1.4 var(--font-ui); letter-spacing: 0.08em; text-transform: uppercase; }
	.tag.v { color: var(--tek); }
	.tag.r { color: var(--fire-text); }
	.foot { display: flex; flex: none; gap: 8px; padding: 8px 12px; border-top: 1px solid var(--border-strong); }
	.tool { display: inline-flex; align-items: center; justify-content: center; gap: 8px; flex: 1; min-height: 46px; border: 1px solid var(--border-strong); border-radius: 3px; background: var(--surface); color: var(--text); font: 600 0.875rem var(--font-ui); cursor: pointer; }
	.tool:hover { border-color: var(--text); }
	.tool[aria-pressed='true'] { border-color: var(--text); background: var(--text); color: var(--surface); }
	.list-btn { display: none; }
	button:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
	.fold:focus-visible { outline-offset: -3px; }
	.list { scroll-padding-top: 36px; }

	.chart-map { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: var(--surface-3); }
	/* Thước theo hồi: bấm một hồi để xem trước đầu hồi đó. Chấm lửa đặc = nơi đang đọc, vòng xanh = nơi đang xem (cùng ký hiệu với bản đồ). */
	.ruler { display: flex; flex: none; gap: 3px; padding: 4px 16px 0; border-bottom: 1px solid var(--border); }
	.seg { display: flex; align-items: center; min-width: 0; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; }
	.seg .bar-in { position: relative; display: block; width: 100%; height: 6px; border-radius: 1px; background: color-mix(in srgb, var(--surface) 55%, var(--border-strong)); }
	.seg.done .bar-in, .seg.now .bar-in { background: color-mix(in srgb, var(--tek) 55%, var(--surface)); }
	.seg:hover .bar-in { outline: 1px solid var(--text); }
	.bar-in i, .bar-in u { position: absolute; top: -4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; box-sizing: border-box; }
	.bar-in i { z-index: 2; border: 2.5px solid var(--tek); background: transparent; }
	.bar-in u { background: var(--fire); border: 2px solid var(--surface); }
	.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

	.swap { animation: ink-in 0.3s var(--ease) both; }
	@keyframes ink-in { from { opacity: 0; translate: 0 4px; } }
	@media (prefers-reduced-motion: reduce) { .swap { animation: none; } }

	@media (max-width: 1100px) and (min-width: 768px) {
		.main { grid-template-columns: 330px minmax(0, 1fr); }
	}

	/* ---- Điện thoại: bản đồ ở trên, bảng điều khiển ở dưới ---- */
	@media (max-width: 767px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape) {
		.bar { padding: 0 8px 0 2px; gap: 6px; }
		.fold span, .sep, h2, .grow { display: none; }
		.fold { padding: 0 10px; }
		.bar { justify-content: space-between; }
		.stat { min-width: 0; gap: 6px; font-size: 0.75rem; }
		.stat.view { margin-left: 0; }
		.main { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
		.chart-map { order: -1; }
		.panel { border-right: 0; border-top: 1px solid var(--border-strong); max-height: 54dvh; }
		.card { padding: 12px 16px 12px; background: var(--surface); border-bottom: 0; }
		.plate { width: 96px; height: 72px; }
		h3 { font-size: 1.1875rem; }
		.routes { padding: 4px 16px 10px; }
		.routes .kick, .routes .note { display: none; }
		.list { display: none; }
		.list.open { display: block; flex: 1; min-height: 168px; border-top: 1px solid var(--border); }
		.panel.listing { max-height: 64dvh; }
		.chart-map { min-height: 220px; }
		.panel.listing .card .head, .panel.listing .card .note, .panel.listing .routes { display: none; }
		.panel.listing .card { padding-bottom: 8px; }
		.ruler { padding: 0 16px; }
		.seg { height: 32px; }
		.foot { padding-bottom: max(8px, env(safe-area-inset-bottom, 0px)); }
		.list-btn { display: inline-flex; }
	}
</style>
