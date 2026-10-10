<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { actRanges } from '#lib/content/resolve.ts';

	let { bundle, journey }: { bundle: BookBundle; journey: Journey } = $props();

	const acts = $derived(actRanges(bundle));
	const act = $derived(acts.find((a) => journey.index >= a.from && journey.index <= a.to));
	/** Vị trí giữa hai sự kiện liền nhau, để vạch hồi nằm giữa chứ không đè lên chấm. */
	const edge = (i: number) => pct(i - 0.5);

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

	<span class="count" aria-live="off">
		{journey.index + 1}<small>/{bundle.events.length}</small>
		{#if act && acts.length > 1}<em>{act.act.title} · {journey.index - act.from + 1}/{act.to - act.from + 1}</em>{/if}
	</span>

	<div class="wrap">
	{#if acts.length > 1}
		<div class="acts">
			{#each acts as a (a.act.id)}
				<button
					class="act"
					class:on={a === act}
					style:left="{a.from ? edge(a.from) : 0}%"
					style:width="{(a.to === journey.max ? 100 : edge(a.to + 1)) - (a.from ? edge(a.from) : 0)}%"
					onclick={() => journey.goto(a.from)}
					title="{a.act.title} ({a.to - a.from + 1} sự kiện)"
					aria-label="Đến hồi {a.act.title}"
				>
					<span>{a.act.title}</span>
				</button>
			{/each}
		</div>
	{/if}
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
		{#each acts.slice(1) as a (a.act.id)}
			<span class="divider" style:left="{edge(a.from)}%"></span>
		{/each}
		<span class="flame" style:left="{pct(journey.progress)}%"></span>
	</div>
	</div>

	<button class="rate" onclick={() => journey.cycleRate()} aria-label="Tốc độ phát: {journey.rate} lần" title="Tốc độ phát">
		{journey.rate}×
	</button>
</div>

<style>
	/* Chân trang của cuốn sách: hai vạch nhũ phía trên, nền giấy hơi sẫm hơn. */
	.timeline {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.625rem 1.25rem 0.75rem;
		background: color-mix(in srgb, var(--chip) 70%, var(--panel)) var(--grain);
		border-top: 1px solid var(--gold-soft);
		box-shadow: inset 0 3px 0 -2px var(--gold-soft);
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
	/* Nút phát như con dấu sáp đỏ. */
	.play {
		width: 44px;
		height: 44px;
		background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--rubric) 80%, white), var(--rubric) 60%);
		color: var(--on-rubric);
		box-shadow:
			0 0 0 3px color-mix(in srgb, var(--rubric) 25%, transparent),
			0 2px 4px rgb(0 0 0 / 0.3);
	}
	.play:hover {
		filter: brightness(1.08);
	}
	.icon:hover:not(:disabled) {
		background: var(--hover);
	}
	.wrap {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		margin: 0 8px;
	}
	.acts {
		position: relative;
		height: 18px;
	}
	.act {
		position: absolute;
		top: 0;
		height: 100%;
		min-width: 0;
		padding: 0 4px;
		border-radius: 4px;
		font: italic 400 0.75rem/18px var(--serif);
		color: var(--muted);
		text-align: center;
	}
	.act span {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.act:hover {
		background: var(--hover);
		color: var(--ink);
	}
	.act.on {
		color: var(--rubric);
		font-style: normal;
		font-weight: 600;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.08em;
		font-size: 0.875rem;
	}
	.divider {
		position: absolute;
		top: 20%;
		bottom: 20%;
		width: 1px;
		background: var(--line-strong);
		pointer-events: none;
	}
	.count {
		min-width: 7.75rem;
	}
	.count em {
		display: block;
		max-width: 9rem;
		overflow: hidden;
		text-overflow: ellipsis;
		margin-top: 2px;
		font: italic 400 0.75rem/1.2 var(--serif);
		color: var(--muted);
	}
	.count {
		font: 600 1rem/1 var(--serif);
		font-variant-numeric: tabular-nums;
		color: var(--ink);
		white-space: nowrap;
	}
	.count small {
		font-weight: 400;
		color: var(--muted);
	}
	.rate {
		min-width: 44px;
		height: 32px;
		padding: 0 0.5rem;
		border: 1px solid var(--line-strong);
		font: italic 500 0.875rem/1 var(--serif);
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}
	.track {
		position: relative;
		height: 30px;
		touch-action: none;
		cursor: pointer;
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
		background: var(--line-strong);
		opacity: 0.6;
	}
	.fill-bar {
		background: var(--rubric);
	}
	/* Mốc sự kiện hình thoi nhỏ, như dấu trang trí trong sách cổ. */
	.tick {
		position: absolute;
		top: 50%;
		width: 7px;
		height: 7px;
		background: var(--panel);
		border: 1.5px solid var(--line-strong);
		transform: translate(-50%, -50%) rotate(45deg);
	}
	.tick.done {
		border-color: var(--rubric);
		background: var(--rubric);
	}
	.tick.current {
		width: 11px;
		height: 11px;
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
	@media (max-width: 860px) {
		.count {
			min-width: 0;
		}
		.count em {
			display: none;
		}
		.act {
			font-size: 0.625rem;
			padding: 0 1px;
		}
	}
	/* Điện thoại dọc: thanh ngang quá hẹp để ghi tên từng hồi, chỉ hiện hồi đang xem cạnh bộ đếm. */
	@media (max-width: 860px) and (orientation: portrait) {
		.acts {
			display: none;
		}
		.count em {
			display: block;
			max-width: none;
		}
		/* Hai hàng: nút điều khiển và bộ đếm ở trên, thanh tiến trình trải hết bề ngang ở dưới. */
		.timeline {
			flex-wrap: wrap;
			row-gap: 0.25rem;
			padding-top: 0.5rem;
			padding-bottom: 0.375rem;
		}
		.count {
			flex: 1;
		}
		.wrap {
			order: 1;
			flex-basis: 100%;
			margin: 0 6px;
		}
	}
	.track:focus-visible {
		outline: 2px solid var(--rubric);
		outline-offset: 2px;
		border-radius: 6px;
	}
</style>
