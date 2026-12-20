<script lang="ts">
	import { tick } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
		import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Mục lục sự kiện, dàn như trang mục lục của một cuốn sách: mỗi hồi là một đề mục, mỗi sự kiện một dòng
	 * có số, tên và đoạn Kinh Thánh. Sợi chỉ bên trái nối các dòng: đoạn đã đọc là nét mực liền, đoạn chưa đọc
	 * là nét đứt, chỗ đang đọc là đốm lửa (cùng ngôn ngữ với sợi chỉ hành trình bên mép trang).
	 * Bấm một sự kiện để đi tới đó; onpick báo cho nơi chứa (vd đóng ngăn kéo).
	 */
	let { bundle, journey, onpick }: { bundle: BookBundle; journey: Journey; onpick?: () => void } = $props();

	const acts = $derived(actRanges(bundle));
	const groups = $derived(
		acts.length
			? acts.map((a) => ({ id: a.act.id, title: a.act.title, from: a.from, to: a.to }))
			: [{ id: 'all', title: '', from: 0, to: bundle.events.length - 1 }]
	);
	const done = $derived(Math.round((journey.index / Math.max(journey.max, 1)) * 100));

	let list: HTMLOListElement;
	let opened = false;
	// Sự kiện đang đọc luôn nằm giữa tầm nhìn của mục lục; lúc vừa mở thì focus cũng đứng sẵn ở đó
	// (bấm Tab là đi tiếp từ chỗ đang đọc, không phải từ đầu sách).
	$effect(() => {
		const i = journey.index;
		tick().then(() => {
			const el = list?.querySelector<HTMLElement>(`[data-i="${i}"]`);
			el?.scrollIntoView({ block: 'center' });
			if (!opened) el?.focus({ preventScroll: true });
			opened = true;
		});
	});

	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

	function pick(i: number) {
		journey.goto(i, i === journey.index + 1);
		onpick?.();
	}
</script>

<nav class="outline" aria-label={t('outlineLabel')}>
	<div class="head">
		<p class="eyebrow">{t('outline')}</p>
		<p class="count">{t('eventOf', { i: journey.index + 1, n: bundle.events.length })}</p>
		<div class="progress" role="progressbar" aria-label={t('passed')} aria-valuenow={done} aria-valuemin={0} aria-valuemax={100}>
			<span style:width="{done}%"></span>
		</div>
	</div>

	<ol class="groups" bind:this={list}>
		{#each groups as g, gi (g.id)}
			<li class="group">
				{#if g.title}
					<p class="act" class:past={g.from <= journey.index}><span>{ROMAN[gi] ?? gi + 1}</span>{g.title}</p>
				{/if}
				<ol>
					{#each bundle.events.slice(g.from, g.to + 1) as e, k (e.id)}
						{@const i = g.from + k}
						<li>
							<button
								type="button"
								class="item"
								class:current={i === journey.index}
								class:past={i < journey.index}
								class:first={i === 0}
								class:last={i === bundle.events.length - 1}
								data-i={i}
								aria-current={i === journey.index ? 'step' : undefined}
								onclick={() => pick(i)}
							>
								<span class="num">{i + 1}</span>
								<span class="text">
									<span class="title">{e.title}</span>
									<span class="ref">{refLabel(bundle.meta.abbr, e.refs)}</span>
									{#if i === journey.index}<span class="here">{t('youAreHere')}</span>{/if}
								</span>
							</button>
						</li>
					{/each}
				</ol>
			</li>
		{/each}
	</ol>
</nav>

<style>
	.outline {
		/* Trục của sợi chỉ, tính từ mép trái. */
		--rail: 22px;
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}
	.head {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: baseline;
		gap: 0.625rem 1rem;
		padding: 0.75rem 1.375rem 0;
	}
	.eyebrow,
	.count {
		margin: 0;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}
	.eyebrow {
		color: var(--rubric);
	}
	.count {
		color: var(--text-2);
		font-variant-numeric: tabular-nums;
	}
	/* Tiến độ: một nét kẻ mảnh, phần đã đi tô mực, đầu nét là đốm lửa. */
	.progress {
		position: relative;
		grid-column: 1 / -1;
		height: 1px;
		background: var(--border-strong);
	}
	.progress span {
		position: absolute;
		left: 0;
		top: -1px;
		height: 3px;
		background: var(--text);
		transition: width 0.4s var(--ease);
	}
	.progress span::after {
		content: '';
		position: absolute;
		right: -4px;
		top: -2.5px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--fire);
		box-shadow: 0 0 0 2px var(--surface);
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.groups {
		flex: 1;
		overflow-y: auto;
		overscroll-behavior: contain;
		/* Không đệm trên: đề mục hồi dính sát mép trên của vùng cuộn. */
		padding: 0 0 2rem;
		scrollbar-width: thin;
	}
	/* Đề mục hồi: số La Mã và tên in hoa mực son, dính ở đầu khi cuộn. */
	.act {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: baseline;
		gap: 0.625rem;
		margin: 0;
		padding: 1.125rem 1.375rem 0.5rem calc(var(--rail) + 22px);
		background: var(--surface);
		/* Giãn dòng tròn điểm ảnh để các đoạn sợi chỉ nối khít nhau. */
		font: 600 0.6875rem/1.125rem var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.act span {
		min-width: 1.75rem;
		font: 600 0.875rem/1.125rem var(--font-serif);
		letter-spacing: 0.04em;
		text-align: right;
	}
	.act::after {
		content: '';
		position: absolute;
		left: calc(var(--rail) + 22px);
		right: 1.375rem;
		bottom: 0;
		border-top: 1px solid var(--border);
	}
	.group:first-child .act {
		padding-top: 0.625rem;
	}

	.item {
		position: relative;
		display: grid;
		grid-template-columns: 1.75rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.625rem;
		width: 100%;
		min-height: 48px;
		padding: 0.5rem 1.375rem 0.5rem calc(var(--rail) + 22px);
		border: 0;
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
		scroll-margin: 3.25rem 0 1rem;
	}
	/* Sợi chỉ: mỗi dòng mang một đoạn; nét đứt cho đoạn chưa đọc, nét mực liền cho đoạn đã đọc. */
	.item::before,
	.act::before {
		--dash: repeating-linear-gradient(to bottom, var(--border-strong) 0 4px, transparent 4px 8px) center / 1.5px 100% no-repeat;
		content: '';
		position: absolute;
		left: var(--rail);
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--dash);
		translate: -50% 0;
	}
	.item.past::before,
	.act.past::before {
		background: var(--text);
	}
	.item.current::before {
		background:
			linear-gradient(var(--text), var(--text)) top / 2px 1.25rem no-repeat,
			var(--dash);
	}
	.item.first::before {
		top: 1.25rem;
	}
	.item.last::before {
		bottom: calc(100% - 1.25rem);
	}
	.group:first-child .act::before {
		display: none;
	}
	/* Mốc trên sợi chỉ. */
	.item::after {
		content: '';
		position: absolute;
		left: var(--rail);
		top: 1.25rem;
		width: 7px;
		height: 7px;
		border: 1.5px solid var(--border-strong);
		border-radius: 50%;
		background: var(--surface);
		translate: -50% -50%;
		transition: border-color 0.15s;
	}
	.item.past::after {
		border-color: var(--text);
		background: var(--text);
	}
	.item.current::after {
		width: 13px;
		height: 13px;
		border: 0;
		background: var(--fire);
		box-shadow:
			0 0 0 3px var(--surface),
			0 0 0 4px var(--fire);
	}
	.num {
		font: 500 0.9375rem/1.375rem var(--font-serif);
		font-variant-numeric: tabular-nums lining-nums;
		color: var(--rubric);
		text-align: right;
	}
	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.title {
		font: 500 1rem/1.375rem var(--font-serif);
		color: var(--text);
		text-wrap: pretty;
	}
	.ref {
		font: italic 400 0.8125rem/1.1875rem var(--font-serif);
		color: var(--text-2);
	}
	/* Chưa đọc tới: mực nhạt hơn một bậc. */
	.item:not(.past, .current) .title {
		color: var(--text-2);
	}
	.item:hover .title {
		color: var(--text);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	.item:hover::after {
		border-color: var(--text);
	}
	.item:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -3px;
	}
	.current .title {
		font-weight: 700;
	}
	.here {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.25rem;
		font: 600 0.6875rem/1.125rem var(--font-ui);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--text);
	}
	.here::before {
		content: '';
		width: 14px;
		border-top: 2px solid var(--fire);
	}
</style>
