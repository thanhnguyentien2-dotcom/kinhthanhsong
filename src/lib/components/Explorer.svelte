<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import MapView from './MapView.svelte';
	import Timeline from './Timeline.svelte';
	import Reader from './Reader.svelte';
	import EventCard from './EventCard.svelte';
	import HypothesisSwitch from './HypothesisSwitch.svelte';
	import { Journey } from '#lib/engine/journey.svelte.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		text,
		backHref = '/',
		basemap,
		workerUrl
	}: {
		bundle: BookBundle;
		text: string[][];
		/** null = ẩn nút quay lại (bản demo một trang). */
		backHref?: string | null;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
	} = $props();

	// svelte-ignore state_referenced_locally
	const startHyp = bundle.meta.hypotheses.find((h) => h.default)?.id ?? bundle.meta.hypotheses[0]?.id ?? '*';
	// svelte-ignore state_referenced_locally
	const journey = new Journey(bundle.events.length, startHyp);
	let cardHeight = $state(0);

	/** Phím tắt toàn trang: Cách = phát/dừng, ←/→ = sự kiện trước/sau, Home/End. */
	function shortcuts(e: KeyboardEvent) {
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
		const t = e.target as HTMLElement | null;
		if (t?.closest('input, textarea, select, [contenteditable], [role="slider"]')) return;
		if (e.key === ' ' && t?.closest('button, a')) return;
		if (e.key === ' ') journey.toggle();
		else if (e.key === 'ArrowRight') journey.next();
		else if (e.key === 'ArrowLeft') journey.prev();
		else if (e.key === 'Home') journey.goto(0);
		else if (e.key === 'End') journey.goto(journey.max);
		else return;
		e.preventDefault();
	}
</script>

<svelte:window onkeydown={shortcuts} />

<div class="explorer">
	<header>
		{#if backHref}
			<a href={backHref} class="back" aria-label="Về thư viện sách">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
			</a>
		{/if}
		<h1>{bundle.meta.title}</h1>
	</header>

	<div class="stage">
		<MapView {bundle} {journey} {basemap} {workerUrl} />
		<HypothesisSwitch hypotheses={bundle.meta.hypotheses} {journey} />
	</div>

	<div class="time"><Timeline {bundle} {journey} /></div>

	<aside class="side">
		<!-- Thẻ sự kiện nổi trên văn bản; văn bản chừa chỗ đúng bằng chiều cao thẻ. -->
		<div class="overlay" bind:clientHeight={cardHeight}>
			<EventCard {bundle} {journey} abbr={bundle.meta.abbr} />
		</div>
		<Reader {bundle} {journey} {text} topInset={cardHeight} />
	</aside>
</div>

<style>
	.explorer {
		display: grid;
		height: 100%;
		grid-template-columns: minmax(0, 1fr) minmax(360px, 440px);
		grid-template-rows: auto minmax(0, 1fr) auto;
		grid-template-areas:
			'head side'
			'stage side'
			'time side';
	}
	header {
		grid-area: head;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-height: 52px;
		padding: 0.5rem 0.75rem;
		background: var(--panel);
		border-bottom: 1px solid var(--line);
	}
	h1 {
		margin: 0;
		font: 600 1.125rem/1.2 var(--serif);
	}
	.back {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 999px;
		color: var(--ink);
	}
	.back svg {
		width: 22px;
		height: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.stage {
		grid-area: stage;
		position: relative;
		overflow: hidden;
	}
	.time {
		grid-area: time;
	}
	.side {
		grid-area: side;
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 0;
		background: var(--panel);
		border-left: 1px solid var(--line);
	}
	.side :global(.reader) {
		flex: 1;
	}
	.overlay {
		position: absolute;
		inset: 0 0 auto;
		z-index: 2;
	}

	/* Điện thoại: bản đồ trên, thanh thời gian giữa, thẻ sự kiện + văn bản cuộn bên dưới. */
	@media (max-width: 860px) {
		.explorer {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 40svh auto minmax(0, 1fr);
			grid-template-areas: 'head' 'stage' 'time' 'side';
		}
		.side {
			border-left: 0;
		}
		.side :global(.card) {
			padding: 0.75rem 1rem;
		}
		.side :global(.card h2) {
			font-size: 1.25rem;
		}
		.side :global(.card .summary) {
			font-size: 0.875rem;
			margin-bottom: 0.375rem;
		}
	}
</style>
