<script lang="ts">
	import { tick } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	/**
	 * Cột trái của trang đọc máy tính: mục lục theo hồi. Chỉ hồi đang đọc mở ra thành các hàng sự kiện
	 * (số, tên, tham chiếu; cao ≥ 44 px); hồi đã qua có dấu ✓, hồi sắp tới ghi số sự kiện.
	 * Bàn phím: ↑/↓ đi giữa mọi hàng đang hiện, Home/End về đầu/cuối, Enter/Cách để tới.
	 */
	let { bundle, journey }: { bundle: BookBundle; journey: Journey } = $props();

	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	const groups = $derived.by(() => {
		const acts = actRanges(bundle).filter((a) => a.from >= 0);
		const out: { id: string; n: number; title: string; from: number; to: number }[] = [];
		// Sự kiện trước hồi đầu tiên (hoặc sách chưa chia hồi) nằm trong một nhóm không tên, luôn mở.
		if (!acts.length || acts[0].from > 0) out.push({ id: 'pre', n: 0, title: '', from: 0, to: (acts[0]?.from ?? bundle.events.length) - 1 });
		acts.forEach((a, k) => out.push({ id: a.act.id, n: k + 1, title: a.act.title, from: a.from, to: a.to }));
		return out;
	});
	const cur = $derived(journey.index);

	let nav: HTMLElement;
	// Sự kiện đang đọc luôn nằm trong tầm nhìn của cột.
	$effect(() => {
		const i = cur;
		tick().then(() => nav?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' }));
	});

	function keys(e: KeyboardEvent) {
		if (e.metaKey || e.ctrlKey || e.altKey) return;
		const all = [...nav.querySelectorAll<HTMLElement>('[data-nav]')];
		const at = all.indexOf(e.target as HTMLElement);
		if (at < 0) return;
		const to = e.key === 'ArrowDown' ? at + 1 : e.key === 'ArrowUp' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -1;
		if (to < 0) return;
		// Chặn lại để phím tắt toàn trang (Home/End = về đầu/cuối sách) không chạy khi đang dò mục lục.
		e.preventDefault();
		e.stopPropagation();
		all[Math.min(Math.max(to, 0), all.length - 1)]?.focus();
	}
	/** Điểm dừng Tab duy nhất: hàng sự kiện đang đọc. */
	const stop = (i: number) => (i === cur ? 0 : -1);
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<nav class="toc" aria-label={t('tocLabel')} bind:this={nav} onkeydown={keys}>
	<ol>
		{#each groups as g (g.id)}
			{@const now = cur >= g.from && cur <= g.to}
			{@const past = g.to < cur}
			<li class="act" class:now class:past>
				{#if g.title}
					<!-- Tiêu đề hồi là nút ĐI TỚI đầu hồi (không phải bung/gập: hồi đang đọc luôn mở), nên không có aria-expanded. -->
					<button type="button" class="head" data-nav tabindex="-1" aria-current={now ? 'location' : undefined} aria-label={t('actGo', { i: ROMAN[g.n - 1] ?? g.n, t: g.title })} onclick={() => journey.goto(g.from, true)}>
						<b>{ROMAN[g.n - 1] ?? g.n}</b>
						<span class="name">{g.title}</span>
						<span class="state">
							{#if past}<Icon name="check" size={14} stroke={2.4} />{:else if !now}{g.to - g.from + 1}{/if}
						</span>
					</button>
				{/if}
				{#if now || !g.title}
					<ol class="events" aria-label={g.title ? t('actHoiTitle', { i: ROMAN[g.n - 1] ?? g.n, t: g.title }) : undefined}>
						{#each bundle.events.slice(g.from, g.to + 1) as e, k (e.id)}
							{@const i = g.from + k}
							<li>
								<button type="button" class="ev" class:here={i === cur} class:done={i < cur} data-i={i} data-nav tabindex={stop(i)} aria-current={i === cur ? 'step' : undefined} onclick={() => journey.goto(i, i === cur + 1)}>
									<span class="n">{i + 1}</span>
									<span class="tx"><span class="ti">{e.title}</span><span class="rf">{refLabel(bundle.meta.abbr, e.refs)}</span></span>
								</button>
							</li>
						{/each}
					</ol>
				{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	.toc { box-sizing: border-box; width: var(--toc-w, 232px); overflow-y: auto; padding: 10px 0 18px; scrollbar-width: thin; }
	ol { margin: 0; padding: 0; list-style: none; }
	button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 0 14px 0 16px; border: 0; background: none; color: var(--text-2); text-align: left; cursor: pointer; }
	button:hover { color: var(--text); background: color-mix(in srgb, var(--text) 5%, transparent); }
	button:focus-visible { outline: 2px solid var(--text); outline-offset: -2px; }
	.head b { flex: none; width: 1.9em; font: 700 0.75rem/1 var(--font-serif); letter-spacing: 0.02em; color: var(--rubric); }
	.head .name { flex: 1; min-width: 0; font: italic 500 0.9375rem/1.3 var(--font-serif); }
	.head .state { flex: none; min-width: 1.4em; font: 600 0.6875rem/1 var(--font-ui); text-align: right; color: var(--text-2); font-variant-numeric: tabular-nums; }
	.act.now > .head { min-height: 48px; color: var(--text); }
	.act.now > .head .name { font-style: normal; font-weight: 650; }
	.act.past > .head .state { color: var(--success); }
	.events { position: relative; margin: 0 0 8px; padding: 0 8px 0 16px; }
	.events::before { content: ''; position: absolute; left: 33px; top: 6px; bottom: 6px; border-left: 1.5px dashed var(--border-strong); }
	.ev { align-items: flex-start; gap: 10px; padding: 8px 12px 8px 8px; border-radius: 3px; color: var(--text); }
	.ev .n { position: relative; z-index: 1; flex: none; display: grid; place-items: center; width: 20px; height: 20px; margin-top: 1px; border: 1.5px solid var(--border-strong); border-radius: 50%; background: var(--surface-2); font: 600 0.625rem/1 var(--font-ui); font-variant-numeric: tabular-nums; color: var(--text-2); }
	.ev.done .n { border-color: var(--text); background: var(--text); color: var(--surface); }
	.ev.here .n { border-color: var(--fire); background: var(--fire); color: #2a1806; }
	.ev .tx { display: flex; flex-direction: column; min-width: 0; }
	.ev .ti { font: 500 0.9375rem/1.3 var(--font-serif); }
	.ev.here .ti { font-weight: 700; }
	.ev .rf { font: 400 0.75rem/1.45 var(--font-ui); color: var(--text-2); }
	.ev.here { background: color-mix(in srgb, var(--fire) 13%, transparent); }
</style>
