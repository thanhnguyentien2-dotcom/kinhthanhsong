<script lang="ts">
	import { onMount, type ComponentProps } from 'svelte';
	import MapView from './MapView.svelte';
	import Stage from './Stage.svelte';
	import Timeline from './Timeline.svelte';
	import Reader from './Reader.svelte';
	import EventCard from './EventCard.svelte';
	import { Journey } from '#lib/engine/journey.svelte.ts';
	import { Quality } from '#lib/engine/quality.svelte.ts';
	import * as persist from '#lib/engine/persist.ts';
	import { Marks } from '#lib/engine/marks.svelte.ts';
	import { refLabel } from '#lib/content/resolve.ts';
	import { APP_NAME } from '#lib/theme.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		text,
		backHref = '/',
		basemap,
		workerUrl,
		initialEvent,
		syncUrl
	}: {
		bundle: BookBundle;
		text: string[][];
		/** null = ẩn nút quay lại (bản demo một trang). */
		backHref?: string | null;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		/** Sự kiện cần mở ngay (từ địa chỉ /Exod/ex-red-sea); mặc định theo lần đọc trước. */
		initialEvent?: string;
		/** Ghi trạng thái lên thanh địa chỉ (vd "/Exod/ex-red-sea?h=arabia"); bỏ qua ở bản demo. */
		syncUrl?: (url: string) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	const startHyp = bundle.meta.hypotheses.find((h) => h.default)?.id ?? bundle.meta.hypotheses[0]?.id ?? '*';
	// svelte-ignore state_referenced_locally
	const journey = new Journey(bundle.events.length, startHyp);
	// Mở thẳng một sự kiện từ địa chỉ: đặt ngay từ đầu (không đợi mount) để HTML prerender đã đúng sự kiện đó.
	// svelte-ignore state_referenced_locally
	const startIdx = initialEvent ? bundle.events.findIndex((e) => e.id === initialEvent) : -1;
	if (startIdx > 0) journey.set(startIdx);

	// Tiêu đề và thẻ chia sẻ theo sự kiện đang xem, cập nhật cả khi chuyển sự kiện trong app. Trang sách
	// chưa chọn sự kiện nào (sự kiện đầu, không có địa chỉ riêng) giữ tiêu đề của cả sách.
	const current = $derived(bundle.events[journey.index]);
	const bookLevel = $derived(journey.index === 0 && !initialEvent);
	const pageTitle = $derived(
		bookLevel
			? `${bundle.meta.shortTitle}: bản đồ hành trình | ${APP_NAME}`
			: `${current.title} (${refLabel(bundle.meta.abbr, current.refs)}) | ${bundle.meta.shortTitle} | ${APP_NAME}`
	);
	const pageDesc = $derived(bookLevel ? bundle.meta.intro : current.summary);
	const quality = new Quality();
	// svelte-ignore state_referenced_locally
	const marks = new Marks(bundle.meta.id);
	let pin = $state<persist.Pin | null>(null);
	// Khôi phục sau khi mount để HTML prerender khớp lúc hydrate: URL được ưu tiên hơn lần xem trước.
	let restored = $state(false);
	/** Bố cục mobile được đồng bộ khi đổi kích thước hoặc xoay máy. */
	let mounted = $state(false);
	let mini = $state(false);
	let portrait = $state(false);
	let stageHeight = $state(0);
	let reading = $state(false);
	let controlsHidden = $state(false);
	const compactLandscape = $derived(mini && !portrait && controlsHidden);
	onMount(() => {
		const mq = matchMedia('(max-width: 860px), (max-width: 1100px) and (max-height: 500px) and (orientation: landscape)');
		const orientation = matchMedia('(orientation: portrait)');
		const sync = () => { mini = mq.matches; portrait = orientation.matches; controlsHidden = false; };
		sync();
		mq.addEventListener('change', sync);
		orientation.addEventListener('change', sync);
		mounted = true;
		quality.init();
		marks.init();
		// Ưu tiên: địa chỉ (đường dẫn rồi query cũ ?e=) > lần đọc trước.
		const fromUrl = syncUrl ? persist.fromQuery(bundle, location.search) : {};
		const s = { ...persist.load(bundle), ...fromUrl, ...(initialEvent ? { e: initialEvent } : {}) };
		const link = syncUrl ? persist.parsePin(location.search, text) : null;
		if (link) {
			pin = link;
			// Liên kết tới một câu: mở đúng sự kiện chứa câu đó.
			const ei = persist.eventOfVerse(bundle, link.c, link.a);
			if (ei >= 0 && !initialEvent) s.e = bundle.events[ei].id;
		}
		if (s.h) journey.hypothesis = s.h;
		if (s.r) journey.setRate(s.r);
		const i = s.e ? bundle.events.findIndex((e) => e.id === s.e) : -1;
		if (i > 0) journey.goto(i);
		restored = true;
		return () => {
			mq.removeEventListener('change', sync);
			orientation.removeEventListener('change', sync);
		};
	});

	const savedEvent = $derived(current.id);
	const snapshot = () => ({ e: savedEvent, h: journey.hypothesis, r: journey.rate });

	// Nhớ vị trí đang đọc và cập nhật URL (chờ ngắn để lúc đang phát không ghi liên tục).
	$effect(() => {
		if (!restored) return;
		const s = snapshot();
		const t = setTimeout(() => {
			persist.save(bundle, s);
			// Đang xem liên kết tới một câu thì giữ nguyên địa chỉ đó cho tới khi người đọc đổi sự kiện.
			syncUrl?.(persist.toUrl(bundle, s, pin && persist.eventOfVerse(bundle, pin.c, pin.a) === journey.index ? pin : null));
		}, 300);
		return () => clearTimeout(t);
	});
	// Đóng tab ngay sau khi chuyển sự kiện thì chưa kịp ghi: ghi nốt vào bộ nhớ (URL không cần).
	const flush = () => restored && persist.save(bundle, snapshot());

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

<svelte:window onkeydown={shortcuts} onpagehide={flush} />

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDesc} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content={APP_NAME} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={pageDesc} />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<main class="explorer" class:compact-landscape={compactLandscape}>
	<div class="book">
	<header hidden={compactLandscape}>
		{#if backHref}
			<a href={backHref} class="back" aria-label="Về thư viện sách">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
				<span>Thư viện</span>
			</a>
		{/if}
		<h1>{bundle.meta.title}</h1>
	</header>

	{#if mounted}
		<Stage {bundle} {journey} {quality} {basemap} {workerUrl} {mini} reading={reading && portrait} bind:height={stageHeight} />
	{:else}
		<div class="stage-placeholder" aria-hidden="true"></div>
	{/if}

	<nav class="time" aria-label="Điều khiển hành trình"><Timeline {bundle} {journey} /></nav>

	{#if compactLandscape}
		<button class="show-controls" onclick={() => (controlsHidden = false)} aria-label="Hiện menu và thẻ sự kiện">Hiện menu</button>
	{/if}
	<section class="event-summary" hidden={compactLandscape} aria-label="Sự kiện đang đọc">
		<EventCard {bundle} {journey} abbr={bundle.meta.abbr} />
	</section>
	<aside class="side">
		<Reader {bundle} {journey} {text} {marks} {pin}
			ready={restored && (!mini || !portrait || stageHeight > 0)}
			onreadingchange={(value) => (reading = value)}
			oncontrolschange={(value) => (controlsHidden = value)}
			topInset={mini && portrait ? stageHeight : 0} />
	</aside>
	</div>
</main>

<style>
	/* Mặt bàn da; cuốn sách mở nằm giữa với bóng đổ. */
	.explorer {
		position: relative;
		height: 100%;
		padding: 12px 14px;
		background:
			radial-gradient(120% 90% at 50% 40%, transparent 55%, rgb(0 0 0 / 0.35)),
			var(--grain),
			var(--desk);
	}
	.book {
		position: relative;
		display: grid;
		height: 100%;
		overflow: hidden;
		border-radius: 4px 4px 6px 6px;
		background: var(--panel) var(--grain);
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.25),
			0 3px 0 -1px var(--line-strong),
			0 6px 0 -2px var(--line),
			var(--page-shadow);
		/* Cuốn sách mở: trang trái là chữ, trang phải là tranh và bản đồ. */
		grid-template-columns: minmax(360px, 0.85fr) minmax(0, 1.15fr);
		grid-template-rows: auto auto minmax(0, 1fr) auto;
		grid-template-areas:
			'head stage'
			'card stage'
			'side stage'
			'time time';
	}
	/* Gáy sách: bóng tối dần về phía mép phải của trang trái. */
	header,
	.event-summary,
	.side {
		box-shadow: inset -22px 0 22px -24px rgb(40 22 8 / 0.55);
	}
	.stage-placeholder {
		grid-area: stage;
		background: var(--paper);
	}
	header[hidden], .event-summary[hidden] { display: none; }
	.show-controls {
		position: absolute; top: 8px; right: 16px; z-index: 5;
		min-height: 36px; padding: 6px 12px;
		border: 1px solid var(--line-strong); border-radius: 999px;
		background: var(--panel); color: var(--ink); font: 500 0.8125rem var(--ui);
		cursor: pointer;
	}
	.book > :global(.stage) {
		grid-area: stage;
		box-shadow:
			inset 26px 0 26px -26px rgb(40 22 8 / 0.6),
			inset 1px 0 0 rgb(40 22 8 / 0.18);
	}
	/* Đầu trang: tên sách viết hoa nhỏ màu đỏ son, như dòng đầu trang của sách in. */
	header {
		grid-area: head;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
		padding: 0.5rem 1.5rem;
	}
	header::after {
		content: '';
		position: absolute;
		left: 1.5rem;
		right: 1.5rem;
		bottom: 0;
		height: 3px;
		border-top: 1px solid var(--gold-soft);
		border-bottom: 1px solid var(--gold-soft);
		opacity: 0.9;
	}
	h1 {
		margin: 0;
		font: 600 0.8125rem/1.2 var(--serif);
		font-variant-caps: all-small-caps;
		letter-spacing: 0.14em;
		font-size: 0.9375rem;
		color: var(--rubric);
		text-align: center;
	}
	.back {
		position: absolute;
		left: 0.75rem;
		top: 50%;
		display: flex;
		align-items: center;
		gap: 0.125rem;
		min-height: 36px;
		padding: 0 0.625rem 0 0.25rem;
		transform: translateY(-50%);
		border-radius: 999px;
		color: var(--muted);
		font: italic 400 0.875rem/1 var(--serif);
		text-decoration: none;
	}
	.back:hover {
		background: var(--hover);
		color: var(--ink);
	}
	.back svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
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
	}
	.side :global(.reader) {
		flex: 1;
	}
	.event-summary {
		grid-area: card;
		min-width: 0;
		max-height: 34svh;
		overflow-y: auto;
	}

	/* Mobile: đầu trang → thẻ sự kiện → khung minh họa → bài đọc; không có timeline. */
	@media (max-width: 860px), (max-width: 1100px) and (max-height: 500px) and (orientation: landscape) {
		.explorer {
			--mobile-stage-height: clamp(220px, 32svh, 300px);
			padding: 0;
			background: var(--panel);
		}
		.book {
			border-radius: 0;
			box-shadow: none;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto minmax(0, 1fr);
			grid-template-areas: 'head' 'card' 'side';
		}
		header, .event-summary, .side { box-shadow: none; }
		header { min-height: 44px; padding: 0.25rem 3.5rem; }
		header::after { left: 1rem; right: 1rem; }
		.back span { display: none; }
		.back { left: 0.375rem; padding: 0 0.5rem; }
		.time { display: none; }
		.book > :global(.stage.mini), .stage-placeholder {
			grid-area: side;
			align-self: start;
			height: var(--mobile-stage-height);
			z-index: 3;
			box-shadow: none;
			pointer-events: none;
		}
		.book :global(.wave-frame), .book :global(.map-settings), .book :global(.settings-dialog) { pointer-events: auto; }
		.side :global(.reader) { padding-top: calc(var(--mobile-stage-height) + 8px) !important; }
		.stage-placeholder { background: linear-gradient(to bottom, var(--panel) 30%, transparent); }
		.event-summary { max-height: 28svh; }
	}
	/* Điện thoại ngang: tận dụng chiều rộng, dành chiều cao cho bài đọc. */
	@media (max-width: 1100px) and (max-height: 500px) and (orientation: landscape),
		(max-width: 860px) and (orientation: landscape) {
		.book {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr);
			grid-template-areas: 'head card' 'side stage';
		}
		.side { border-right: 1px solid var(--line); }
		.explorer.compact-landscape .book { grid-template-rows: 0 minmax(0, 1fr); }
		.side :global(.reader) { padding-top: 8px !important; }
		.book > :global(.stage.mini), .stage-placeholder { grid-area: stage; align-self: stretch; height: auto; }
	}
</style>
