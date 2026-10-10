<script lang="ts">
	import { onMount, onDestroy, untrack, type ComponentProps } from 'svelte';
	import MapView from '#lib/features/stage/MapView.svelte';
	import Stage, { type StageView } from '#lib/features/stage/Stage.svelte';
	import Player from '#lib/features/player/Player.svelte';
	import Reader from '#lib/features/reader/Reader.svelte';
	import EventHeader from '#lib/features/reader/EventHeader.svelte';
	import Outline from '#lib/features/outline/Outline.svelte';
	import CommandPalette from '#lib/features/search/CommandPalette.svelte';
	import { buildIndex, type LibraryBook, type SearchHit } from '#lib/features/search/search.ts';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import TranslationPicker from '#lib/features/translation/TranslationPicker.svelte';
	import { BookText, catalog } from '#lib/features/translation/translations.svelte.ts';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import BookSwitcher from '#lib/features/shell/BookSwitcher.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { Journey } from '#lib/engine/journey.svelte.ts';
	import { Quality } from '#lib/engine/quality.svelte.ts';
	import * as persist from '#lib/engine/persist.ts';
	import { Marks } from '#lib/engine/marks.svelte.ts';
	import { refLabel } from '#lib/content/resolve.ts';
	import { localize } from '#lib/content/localize.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

	/**
	 * Không gian đọc một sách. Màn hình rộng: mục lục | văn bản | tranh & bản đồ, thanh phát ở dưới.
	 * Điện thoại: một khung tại một thời điểm, chọn bằng thanh tab dưới cùng (Đọc, Tranh, Bản đồ, Mục lục).
	 * Mọi khung đọc cùng một Journey nên không bao giờ lệch nhau.
	 */
	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		text,
		library = [],
		basemap,
		workerUrl,
		initialEvent,
		syncUrl,
		navigate = (url) => location.assign(url)
	}: {
		bundle: BookBundle;
		text: string[][];
		/** Danh sách sách cho bộ chọn sách và tìm kiếm; rỗng = ẩn bộ chọn (bản demo một trang). */
		library?: LibraryBook[];
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		/** Sự kiện cần mở ngay (từ địa chỉ /Exod/ex-red-sea); mặc định theo lần đọc trước. */
		initialEvent?: string;
		/** Ghi trạng thái lên thanh địa chỉ (vd "/Exod/ex-red-sea?h=arabia"); bỏ qua ở bản demo. */
		syncUrl?: (url: string) => void;
		/** Chuyển sang trang khác (sách khác, trang chủ). */
		navigate?: (url: string) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	const startHyp = bundle.meta.hypotheses.find((h) => h.default)?.id ?? bundle.meta.hypotheses[0]?.id ?? '*';
	// svelte-ignore state_referenced_locally
	const journey = new Journey(bundle.events.length, startHyp);
	// Mở thẳng một sự kiện từ địa chỉ: đặt ngay từ đầu (không đợi mount) để HTML prerender đã đúng sự kiện đó.
	// svelte-ignore state_referenced_locally
	const startIdx = initialEvent ? bundle.events.findIndex((e) => e.id === initialEvent) : -1;
	if (startIdx > 0) journey.set(startIdx);

	/** Nội dung theo ngôn ngữ giao diện; id, câu, tọa độ giống hệt bản gốc nên Journey và URL không đổi. */
	const book = $derived(localize(bundle, settings.locale));

	// Tiêu đề và thẻ chia sẻ theo sự kiện đang xem.
	const current = $derived(book.events[journey.index]);
	const bookLevel = $derived(journey.index === 0 && !initialEvent);
	const pageTitle = $derived(
		bookLevel
			? `${book.meta.shortTitle}: ${t('journey').toLowerCase()} | ${t('appName')}`
			: `${current.title} (${refLabel(book.meta.abbr, current.refs)}) | ${book.meta.shortTitle} | ${t('appName')}`
	);
	const pageDesc = $derived(bookLevel ? book.meta.intro : current.summary);
	const quality = new Quality();
	// svelte-ignore state_referenced_locally
	const marks = new Marks(bundle.meta.id);
	// Văn bản theo bản dịch đang chọn; prerender luôn là bản 1925 có sẵn.
	// svelte-ignore state_referenced_locally
	const bookText = new BookText(bundle.meta.id, text);
	const translation = $derived(catalog.info(bookText.shown));
	onDestroy(() => bookText.destroy());
	/** Chương đang đọc (tải trước khi đổi bản dịch). */
	const firstChapter = () => bundle.events[journey.index].refs[0].c - 1;
	const retryText = () => bookText.use(bookText.wanted, firstChapter());
	const minutes = (at?: number) => Math.max(1, Math.ceil(((at ?? 0) - Date.now()) / 60000));
	const searchIndex = $derived(
		buildIndex(book, library, bookText.text, {
			events: (n) => t('nEvents', { n }),
			ready: t('bookReady'),
			soon: t('bookSoon'),
			bookName
		})
	);
	let pin = $state<persist.Pin | null>(null);
	let reader = $state<Reader>();

	// ---- Bố cục ----
	type Tab = 'read' | 'scene' | 'map' | 'outline';
	let mounted = $state(false);
	/** Điện thoại (dọc hoặc ngang). */
	let mobile = $state(false);
	/** Đủ rộng để mục lục nằm cố định bên trái; hẹp hơn thì mục lục là ngăn kéo. */
	let wide = $state(true);
	let outlineOpen = $state(true);
	let drawerOpen = $state(false);
	let paletteOpen = $state(false);
	let stageView = $state<StageView>('scene');
	let tab = $state<Tab>('read');
	const OUTLINE_KEY = 'outline-open';

	function setTab(t: Tab) {
		tab = t;
		if (t === 'scene' && stageView === 'map') stageView = 'scene';
		if (t === 'map') stageView = 'map';
	}
	// Trên điện thoại, tab Tranh/Bản đồ đi theo chế độ khung minh họa (vd bấm ô bản đồ nhỏ).
	const activeTab = $derived<Tab>(tab === 'scene' || tab === 'map' ? (stageView === 'map' ? 'map' : 'scene') : tab);
	const TABS = $derived<{ id: Tab; label: string; icon: IconName }[]>([
		{ id: 'read', label: t('tabRead'), icon: 'book-open' },
		{ id: 'scene', label: t('tabScene'), icon: 'image' },
		{ id: 'map', label: t('tabMap'), icon: 'map' },
		{ id: 'outline', label: t('tabOutline'), icon: 'list' }
	]);

	function toggleOutline() {
		if (!wide) {
			drawerOpen = !drawerOpen;
			return;
		}
		outlineOpen = !outlineOpen;
		try {
			localStorage.setItem(OUTLINE_KEY, outlineOpen ? '1' : '0');
		} catch {}
	}

	// Khôi phục sau khi mount để HTML prerender khớp lúc hydrate: URL được ưu tiên hơn lần xem trước.
	let restored = $state(false);
	onMount(() => {
		const phone = matchMedia('(max-width: 767px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
		const big = matchMedia('(min-width: 1280px)');
		const sync = () => {
			mobile = phone.matches;
			wide = big.matches;
		};
		sync();
		phone.addEventListener('change', sync);
		big.addEventListener('change', sync);
		try {
			outlineOpen = localStorage.getItem(OUTLINE_KEY) !== '0';
		} catch {}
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
		// Bản dịch: tải lại khi người đọc đổi bản hoặc đổi ngôn ngữ (với lựa chọn "tự động").
		$effect.root(() => {
			$effect(() => {
				const want = bookText.wanted;
				// Bản vừa tải lỗi thì không tự tải lại (tránh dội yêu cầu lên API); người đọc bấm Thử lại.
				if (want !== bookText.shown && want !== bookText.loading?.id && bookText.error?.id !== want) {
					if (want.startsWith('yv:')) catalog.load();
					bookText.use(want, untrack(firstChapter));
				}
			});
		});
		return () => {
			phone.removeEventListener('change', sync);
			big.removeEventListener('change', sync);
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

	function onSearch(hit: SearchHit) {
		if (hit.kind === 'book') {
			navigate(hit.ready ? `/${hit.book}` : '/');
			return;
		}
		if (mobile) setTab('read');
		if (hit.kind === 'verse') reader?.revealVerse(hit.c, hit.v);
		else journey.goto(hit.event);
	}

	/** Phím tắt toàn trang: ⌘K tìm, Cách = phát/dừng, ←/→ = sự kiện trước/sau, Home/End, [ = mục lục. */
	function shortcuts(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			paletteOpen = !paletteOpen;
			return;
		}
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || paletteOpen) return;
		const t = e.target as HTMLElement | null;
		if (t?.closest('input, textarea, select, [contenteditable], [role="slider"], dialog')) return;
		if (e.key === ' ' && t?.closest('button, a')) return;
		if (e.key === '/') paletteOpen = true;
		else if (e.key === '[') toggleOutline();
		else if (e.key === ' ') journey.toggle();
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
	<meta property="og:site_name" content={t('appName')} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={pageDesc} />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<div class="workspace" class:mobile class:with-outline={!mobile && wide && outlineOpen} data-tab={activeTab}>
	<div class="top">
		<TopBar onsearch={() => (paletteOpen = true)}>
			{#snippet start()}
				{#if !mobile}
					<IconButton icon="sidebar" label={wide && outlineOpen ? t('hideOutline') : t('showOutline')} onclick={toggleOutline} pressed={wide ? outlineOpen : drawerOpen} aria-keyshortcuts="[" />
				{/if}
			{/snippet}
			{#snippet center()}
				{#if library.length}
					<BookSwitcher current={book.meta.id} title={book.meta.title} {library} />
				{:else}
					<span class="book-title">{book.meta.title}</span>
				{/if}
			{/snippet}
		</TopBar>
	</div>

	{#if !mobile && wide && outlineOpen}
		<aside class="outline-col"><Outline bundle={book} {journey} /></aside>
	{/if}

	<section class="read panel" aria-label={t('readBible')}>
		<EventHeader bundle={book} {journey}>
			{#snippet extra()}<TranslationPicker book={bundle.meta.id} text={bookText} onretry={retryText} />{/snippet}
		</EventHeader>
		{#if bookText.loading}
			<div class="loading" role="status">
				<span class="bar" style:width="{(bookText.loading.done / bookText.loading.total) * 100}%"></span>
				<span class="label">{t('translationLoading', { t: catalog.info(bookText.loading.id)?.abbr ?? 'YouVersion', d: bookText.loading.done, n: bookText.loading.total })}</span>
			</div>
		{:else if bookText.error}
			<p class="notice" role="status">
				<span>
					{bookText.error.status === 429
						? t('translationLimited', { m: minutes(bookText.error.retryAt), f: catalog.info(bookText.shown)?.abbr ?? '' })
						: t('translationError', { t: catalog.info(bookText.error.id)?.abbr ?? 'YouVersion', f: catalog.info(bookText.shown)?.abbr ?? '' })}
				</span>
				<button type="button" onclick={retryText}>{t('retry')}</button>
			</p>
		{/if}
		<Reader bind:this={reader} bundle={book} {journey} text={bookText.text} {marks} {pin} ready={restored} {translation} />
	</section>

	<div class="stage panel">
		{#if mounted}
			<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} bind:view={stageView} compact={mobile} />
		{/if}
	</div>

	{#if mobile}
		<section class="outline-pane" aria-label={t('outline')}>
			<Outline bundle={book} {journey} onpick={() => setTab('read')} />
		</section>
	{/if}

	<footer class="player">
		<Player bundle={book} {journey} compact={mobile} />
	</footer>

	{#if mobile}
		<nav class="tabbar" aria-label={t('views')}>
			{#each TABS as t (t.id)}
				<button type="button" class:on={activeTab === t.id} aria-current={activeTab === t.id ? 'page' : undefined} onclick={() => setTab(t.id)}>
					<Icon name={t.icon} size={22} stroke={activeTab === t.id ? 2 : 1.75} />
					<span>{t.label}</span>
				</button>
			{/each}
		</nav>
	{/if}
</div>

{#if !wide && !mobile}
	<Sheet bind:open={drawerOpen} side="left" label={t('outline')} width={340}>
		{#snippet children({ close })}<Outline bundle={book} {journey} onpick={close} />{/snippet}
	</Sheet>
{/if}
<CommandPalette bind:open={paletteOpen} index={searchIndex} onselect={onSearch} />

<style>
	/* Bố cục rộng: các khung là "tấm" bo góc nằm trên nền. */
	.workspace {
		display: grid;
		height: 100dvh;
		grid-template-columns: minmax(380px, 0.9fr) minmax(0, 1.1fr);
		grid-template-rows: auto minmax(0, 1fr) auto;
		grid-template-areas:
			'top top'
			'read stage'
			'player player';
		gap: 0 12px;
		padding: 0 12px;
		background: var(--bg);
	}
	.workspace.with-outline {
		grid-template-columns: 300px minmax(380px, 0.9fr) minmax(0, 1.1fr);
		grid-template-areas:
			'top top top'
			'outline read stage'
			'player player player';
	}
	.top {
		grid-area: top;
		margin: 0 -12px;
	}
	.book-title {
		font: 650 1rem/1.2 var(--font-serif);
	}
	.outline-col {
		grid-area: outline;
		min-height: 0;
		margin-right: -4px;
	}
	.panel {
		min-height: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-xl);
		background: var(--surface);
		box-shadow: var(--shadow-sm);
	}
	.read {
		grid-area: read;
		display: flex;
		flex-direction: column;
	}
	.read :global(.reader) {
		flex: 1;
		min-height: 0;
	}
	.read :global(.event) {
		border-bottom: 1px solid var(--border);
	}
	.loading {
		position: relative;
		padding: 0.5rem 1.5rem;
		border-bottom: 1px solid var(--border);
		background: var(--surface-2);
		font: 500 0.75rem/1.3 var(--font-ui);
		color: var(--text-2);
	}
	.loading .bar {
		position: absolute;
		left: 0;
		bottom: -1px;
		height: 2px;
		background: var(--accent);
		transition: width 0.2s;
	}
	.notice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 0.5rem 1.5rem;
		border-bottom: 1px solid var(--border);
		background: var(--fire-soft);
		font: 500 0.75rem/1.4 var(--font-ui);
		color: var(--text-2);
	}
	.notice span {
		flex: 1;
	}
	.notice button {
		flex: none;
		padding: 0.25rem 0.75rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: 600 0.75rem/1.3 var(--font-ui);
		cursor: pointer;
	}
	.stage {
		grid-area: stage;
		position: relative;
		background: var(--paper);
	}
	.stage > :global(.stage) {
		position: absolute;
		inset: 0;
	}
	.player {
		grid-area: player;
		margin: 0 -12px;
	}

	/* ---- Điện thoại: một khung tại một thời điểm ---- */
	.workspace.mobile {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr) auto auto;
		grid-template-areas: 'top' 'main' 'player' 'tabs';
		gap: 0;
		padding: 0;
	}
	.mobile .top {
		margin: 0;
		border-bottom: 1px solid var(--border);
		background: var(--surface);
	}
	.mobile .read,
	.mobile .stage,
	.outline-pane {
		grid-area: main;
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	.outline-pane {
		min-height: 0;
		background: var(--surface);
	}
	/* Khung không được chọn vẫn giữ kích thước (để văn bản cuộn đúng chỗ), chỉ ẩn đi. */
	.mobile .read,
	.mobile .stage,
	.outline-pane {
		position: relative;
		z-index: 1;
	}
	.mobile:not([data-tab='read']) .read,
	.mobile[data-tab='read'] .stage,
	.mobile[data-tab='outline'] .stage,
	.mobile:not([data-tab='outline']) .outline-pane {
		z-index: 0;
		visibility: hidden;
		opacity: 0;
		pointer-events: none;
	}
	/* Một số phần tử của bản đồ tự đặt visibility riêng: ẩn cả chúng. */
	.mobile[data-tab='read'] .stage :global(*),
	.mobile[data-tab='outline'] .stage :global(*) {
		visibility: hidden !important;
	}
	.mobile .player {
		margin: 0;
		border-top: 1px solid var(--border);
		background: var(--surface);
	}
	.tabbar {
		grid-area: tabs;
		display: flex;
		padding: 0 0.25rem env(safe-area-inset-bottom, 0px);
		border-top: 1px solid var(--border);
		background: var(--surface);
	}
	.tabbar button {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		gap: 0.1875rem;
		padding: 0.5rem 0 0.4375rem;
		border: 0;
		background: transparent;
		color: var(--text-3);
		font: 500 0.6875rem/1 var(--font-ui);
		cursor: pointer;
	}
	.tabbar button.on {
		color: var(--accent);
		font-weight: 600;
	}
	.tabbar button :global(.icon) {
		transition: transform 0.2s var(--ease);
	}
	.tabbar button.on :global(.icon) {
		transform: translateY(-1px);
	}
	/* Điện thoại ngang: thanh tab nằm dọc bên trái cho đỡ tốn chiều cao. */
	@media (max-width: 1024px) and (max-height: 520px) and (orientation: landscape) {
		.workspace.mobile {
			grid-template-columns: 72px minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr) auto;
			grid-template-areas: 'tabs top' 'tabs main' 'tabs player';
		}
		.tabbar {
			flex-direction: column;
			justify-content: center;
			padding: env(safe-area-inset-left, 0px) 0 0;
			border-top: 0;
			border-right: 1px solid var(--border);
		}
		.tabbar button {
			flex: none;
			padding: 0.75rem 0;
		}
	}
</style>
