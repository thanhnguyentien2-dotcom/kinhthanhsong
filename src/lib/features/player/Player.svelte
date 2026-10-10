<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { actRanges } from '#lib/content/resolve.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Thanh phát hành trình: trước/phát/sau, tên sự kiện, thanh tiến trình chia theo hồi, tốc độ.
	 * compact = bản gọn trên điện thoại (một hàng, thanh tiến trình mảnh phía trên).
	 */
	let { bundle, journey, compact = false }: { bundle: BookBundle; journey: Journey; compact?: boolean } = $props();

	const acts = $derived(actRanges(bundle));
	const act = $derived(acts.find((a) => journey.index >= a.from && journey.index <= a.to));
	const event = $derived(bundle.events[journey.index]);
	const pct = (p: number) => (journey.max ? (p / journey.max) * 100 : 0);
	/** Vị trí giữa hai sự kiện liền nhau, để vạch hồi nằm giữa chứ không đè lên chấm. */
	const edge = (i: number) => pct(i - 0.5);

	let track = $state<HTMLDivElement>();
	let dragging = $state(false);
	let hover = $state<{ x: number; i: number } | null>(null);

	function ratio(e: PointerEvent) {
		const r = track!.getBoundingClientRect();
		return Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
	}
	function down(e: PointerEvent) {
		dragging = true;
		track!.setPointerCapture(e.pointerId);
		journey.seek(ratio(e) * journey.max);
	}
	function move(e: PointerEvent) {
		const x = ratio(e);
		hover = { x: x * 100, i: Math.round(x * journey.max) };
		if (dragging) journey.seek(x * journey.max);
	}
	function up() {
		if (!dragging) return;
		dragging = false;
		// Thả tay thì bám vào sự kiện gần nhất.
		journey.goto(Math.round(journey.progress));
	}
	function key(e: KeyboardEvent) {
		const k = e.key;
		if (k === 'ArrowRight' || k === 'ArrowUp') journey.next();
		else if (k === 'ArrowLeft' || k === 'ArrowDown') journey.prev();
		else if (k === 'Home') journey.goto(0);
		else if (k === 'End') journey.goto(journey.max);
		else if (k === ' ') journey.toggle();
		else return;
		e.preventDefault();
	}
</script>

<div class="player" class:compact>
	<div class="controls">
		<IconButton icon="skip-back" label={t('prev')} size={compact ? 'sm' : 'md'} onclick={() => journey.prev()} disabled={journey.index === 0} />
		<IconButton
			icon={journey.playing ? 'pause' : 'play'}
			iconFill={!journey.playing}
			label={journey.playing ? t('pause') : t('play')}
			variant="solid"
			size={compact ? 'md' : 'lg'}
			onclick={() => journey.toggle()}
		/>
		<IconButton icon="skip-forward" label={t('next')} size={compact ? 'sm' : 'md'} onclick={() => journey.next()} disabled={journey.progress >= journey.max} />
	</div>

	<div class="now" aria-live="off">
		<strong>{event.title}</strong>
		<span>
			{#if act && acts.length > 1}{act.act.title} · {/if}{journey.index + 1}/{bundle.events.length}
		</span>
	</div>

	<div class="scrub">
		{#if acts.length > 1 && !compact}
			<div class="acts">
				{#each acts as a (a.act.id)}
					<button
						type="button"
						class="act"
						class:on={a === act}
						style:left="{a.from ? edge(a.from) : 0}%"
						style:width="{(a.to === journey.max ? 100 : edge(a.to + 1)) - (a.from ? edge(a.from) : 0)}%"
						onclick={() => journey.goto(a.from)}
						title={t('actCount', { t: a.act.title, n: a.to - a.from + 1 })}
						aria-label={t('goAct', { t: a.act.title })}><span>{a.act.title}</span></button
					>
				{/each}
			</div>
		{/if}
		<div
			class="track"
			bind:this={track}
			role="slider"
			tabindex="0"
			aria-label={t('timeline')}
			aria-valuemin={1}
			aria-valuemax={bundle.events.length}
			aria-valuenow={journey.index + 1}
			aria-valuetext={event.title}
			onpointerdown={down}
			onpointermove={move}
			onpointerleave={() => (hover = null)}
			onpointerup={up}
			onpointercancel={up}
			onkeydown={key}
		>
			<div class="rail">
				{#each acts as a, k (a.act.id)}
					<span class="seg" class:gap={k > 0} style:left="{a.from ? edge(a.from) : 0}%" style:right="{a.to === journey.max ? 0 : 100 - edge(a.to + 1)}%"></span>
				{/each}
			</div>
			<div class="fill" style:width="{pct(journey.progress)}%"></div>
			{#if !compact}
				{#each bundle.events as e, i (e.id)}
					<span class="tick" class:done={i <= journey.progress} style:left="{pct(i)}%"></span>
				{/each}
			{/if}
			<span class="thumb" class:active={dragging} style:left="{pct(journey.progress)}%"></span>
			{#if hover && !compact}
				<span class="tip" style:left="{hover.x}%">{bundle.events[hover.i].title}</span>
			{/if}
		</div>
	</div>

	{#if !compact}
		<button type="button" class="rate" onclick={() => journey.cycleRate()} aria-label={t('speedLabel', { n: journey.rate })} title={t('speed')}>
			{journey.rate}×
		</button>
	{/if}
</div>

<style>
	.player {
		display: grid;
		grid-template-columns: auto minmax(9rem, 15rem) minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.75rem 1.25rem;
		padding: 0.625rem 1.25rem;
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	.now {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.now strong {
		overflow: hidden;
		font: 600 0.9375rem/1.3 var(--font-ui);
		color: var(--text);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.now span {
		overflow: hidden;
		font: 400 0.8125rem/1.3 var(--font-ui);
		color: var(--text-3);
		font-variant-numeric: tabular-nums;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.scrub {
		min-width: 0;
	}
	.acts {
		position: relative;
		height: 20px;
	}
	.act {
		position: absolute;
		top: 0;
		height: 100%;
		min-width: 0;
		padding: 0 4px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		font: 500 0.6875rem/20px var(--font-ui);
		color: var(--text-3);
		text-align: center;
		cursor: pointer;
	}
	.act span {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.act:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.act.on {
		color: var(--accent-text);
		font-weight: 600;
	}
	.track {
		position: relative;
		height: 24px;
		touch-action: none;
		cursor: pointer;
		border-radius: 6px;
	}
	.rail,
	.fill {
		position: absolute;
		top: 50%;
		left: 0;
		height: 4px;
		transform: translateY(-50%);
	}
	.rail {
		right: 0;
	}
	/* Mỗi hồi là một đoạn riêng, cách nhau một khe nhỏ. */
	.seg {
		position: absolute;
		top: 0;
		bottom: 0;
		border-radius: 4px;
		background: var(--surface-3);
	}
	.seg.gap {
		margin-left: 3px;
	}
	.fill {
		border-radius: 4px;
		background: var(--accent);
	}
	.tick {
		position: absolute;
		top: 50%;
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: var(--border-strong);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}
	.tick.done {
		background: color-mix(in srgb, var(--on-accent) 70%, var(--accent));
	}
	/* Núm kéo: chấm trụ lửa. */
	.thumb {
		position: absolute;
		top: 50%;
		width: 16px;
		height: 16px;
		border: 3px solid var(--surface);
		border-radius: 50%;
		background: var(--fire);
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--fire) 40%, transparent),
			0 2px 6px rgb(0 0 0 / 0.25);
		transform: translate(-50%, -50%);
		transition: transform 0.15s var(--ease);
		pointer-events: none;
	}
	.track:hover .thumb,
	.thumb.active {
		transform: translate(-50%, -50%) scale(1.2);
	}
	.tip {
		position: absolute;
		bottom: calc(100% + 6px);
		max-width: 16rem;
		overflow: hidden;
		padding: 0.25rem 0.5rem;
		border-radius: 6px;
		background: var(--text);
		color: var(--bg);
		font: 500 0.75rem/1.3 var(--font-ui);
		text-overflow: ellipsis;
		white-space: nowrap;
		transform: translateX(-50%);
		pointer-events: none;
	}
	.track:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.rate {
		min-width: 48px;
		height: 32px;
		padding: 0 0.625rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-2);
		font: 600 0.8125rem/1 var(--font-ui);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.rate:hover {
		background: var(--surface-2);
		color: var(--text);
	}

	/* Bản gọn: thanh mảnh ở mép trên, tên sự kiện bên trái, nút bên phải. */
	.compact {
		position: relative;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0.5rem;
		padding: 0.5rem 0.5rem 0.5rem 1rem;
	}
	.compact .controls {
		order: 2;
	}
	.compact .scrub {
		position: absolute;
		inset: -10px 0 auto;
	}
	.compact .track {
		height: 20px;
		border-radius: 0;
	}
	.compact .rail,
	.compact .fill {
		height: 3px;
	}
	.compact .seg,
	.compact .fill {
		border-radius: 0;
	}
	.compact .thumb {
		width: 12px;
		height: 12px;
		border-width: 2px;
	}
	@media (max-width: 1100px) {
		.player:not(.compact) {
			grid-template-columns: auto minmax(0, 1fr) auto;
		}
		.player:not(.compact) .now {
			display: none;
		}
	}
</style>
