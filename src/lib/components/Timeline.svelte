<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';

	let { bundle, journey }: { bundle: BookBundle; journey: Journey } = $props();

	let track: HTMLDivElement;
	let dragging = $state(false);
	const pct = (p: number) => (journey.max ? (p / journey.max) * 100 : 0);

	function seekFromPointer(e: PointerEvent) {
		const r = track.getBoundingClientRect();
		const x = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
		journey.seek(x * journey.max);
	}
	function down(e: PointerEvent) {
		dragging = true;
		track.setPointerCapture(e.pointerId);
		seekFromPointer(e);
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

<div class="timeline">
	<div class="controls">
		<button class="icon" onclick={() => journey.prev()} aria-label="Sự kiện trước" disabled={journey.index === 0}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
		</button>
		<button class="play" onclick={() => journey.toggle()} aria-label={journey.playing ? 'Tạm dừng' : 'Phát hành trình'}>
			{#if journey.playing}
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>
			{:else}
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" class="fill" /></svg>
			{/if}
		</button>
		<button class="icon" onclick={() => journey.next()} aria-label="Sự kiện sau" disabled={journey.progress >= journey.max}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
		</button>
	</div>

	<span class="count" aria-live="off">{journey.index + 1}<small>/{bundle.events.length}</small></span>

	<div
		class="track"
		bind:this={track}
		role="slider"
		tabindex="0"
		aria-label="Dòng thời gian sự kiện"
		aria-valuemin={1}
		aria-valuemax={bundle.events.length}
		aria-valuenow={journey.index + 1}
		aria-valuetext={bundle.events[journey.index].title}
		onpointerdown={down}
		onpointermove={(e) => dragging && seekFromPointer(e)}
		onpointerup={up}
		onpointercancel={up}
		onkeydown={key}
	>
		<div class="rail"></div>
		<div class="fill-bar" style:width="{pct(journey.progress)}%"></div>
		{#each bundle.events as e, i (e.id)}
			<span
				class="tick"
				class:done={i <= journey.progress}
				class:current={i === journey.index}
				style:left="{pct(i)}%"
				title={e.title}
			></span>
		{/each}
		<span class="flame" style:left="{pct(journey.progress)}%"></span>
	</div>

	<button class="rate" onclick={() => journey.cycleRate()} aria-label="Tốc độ phát: {journey.rate} lần" title="Tốc độ phát">
		{journey.rate}×
	</button>
</div>

<style>
	.timeline {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.625rem 1rem;
		background: var(--panel);
		border-top: 1px solid var(--line);
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	button {
		display: grid;
		place-items: center;
		border: 0;
		background: transparent;
		color: var(--ink);
		cursor: pointer;
		border-radius: 999px;
	}
	button:disabled {
		opacity: 0.3;
		cursor: default;
	}
	button svg {
		width: 22px;
		height: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	button svg .fill {
		fill: currentColor;
	}
	.icon {
		width: 36px;
		height: 36px;
	}
	.play {
		width: 44px;
		height: 44px;
		background: var(--tekhelet);
		color: var(--on-tekhelet);
	}
	.count {
		font: 600 0.875rem/1 var(--sans, inherit);
		font-variant-numeric: tabular-nums;
		color: var(--ink);
		white-space: nowrap;
	}
	.count small {
		font-weight: 400;
		opacity: 0.6;
	}
	.rate {
		min-width: 44px;
		height: 32px;
		padding: 0 0.5rem;
		border: 1px solid var(--line-strong);
		font: 600 0.8125rem/1 var(--sans, inherit);
		font-variant-numeric: tabular-nums;
	}
	.track {
		position: relative;
		flex: 1;
		height: 36px;
		touch-action: none;
		cursor: pointer;
		margin: 0 8px;
	}
	.rail,
	.fill-bar {
		position: absolute;
		top: 50%;
		left: 0;
		height: 3px;
		transform: translateY(-50%);
		border-radius: 2px;
	}
	.rail {
		right: 0;
		background: var(--line);
	}
	.fill-bar {
		background: var(--tekhelet);
	}
	.tick {
		position: absolute;
		top: 50%;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--panel);
		border: 2px solid var(--line-strong);
		transform: translate(-50%, -50%);
	}
	.tick.done {
		border-color: var(--tekhelet);
		background: var(--tekhelet);
	}
	.tick.current {
		width: 13px;
		height: 13px;
	}
	.flame {
		position: absolute;
		top: 50%;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: radial-gradient(circle, #fff3d6 0 30%, #e59a2f 31% 60%, rgba(229, 154, 47, 0) 61%);
		box-shadow: 0 0 12px 3px rgba(229, 154, 47, 0.55);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}
	.track:focus-visible {
		outline: 2px solid var(--tekhelet);
		outline-offset: 2px;
		border-radius: 6px;
	}
</style>
