<script lang="ts">
	import { onMount, onDestroy, tick, untrack, type ComponentProps } from 'svelte';
	import MapView from '#lib/features/stage/MapView.svelte';
	import Stage, { type StageView } from '#lib/features/stage/Stage.svelte';
	import Reader from '#lib/features/reader/Reader.svelte';
	import Outline from '#lib/features/outline/Outline.svelte';
	import StoryCard from '#lib/features/story/StoryCard.svelte';
	import StoryNav from '#lib/features/story/StoryNav.svelte';
	import NowReading from '#lib/features/story/NowReading.svelte';
	import SettingsMenu from '#lib/features/shell/SettingsMenu.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';
	import CommandPalette from '#lib/features/search/CommandPalette.svelte';
	import { buildIndex, type LibraryBook, type SearchHit } from '#lib/features/search/search.ts';
	import TranslationPicker from '#lib/features/translation/TranslationPicker.svelte';
	import { BookText, catalog } from '#lib/features/translation/translations.svelte.ts';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import BookSwitcher from '#lib/features/shell/BookSwitcher.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { Journey } from '#lib/engine/journey.svelte.ts';
	import { Quality } from '#lib/engine/quality.svelte.ts';
	import * as persist from '#lib/engine/persist.ts';
	import { Marks } from '#lib/engine/marks.svelte.ts';
	import { refLabel } from '#lib/content/resolve.ts';
	import { localize } from '#lib/content/localize.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

	/**
	 * Không gian của một sách, hai chế độ:
	 *  - Câu chuyện (mặc định): mỗi lần một sự kiện, tranh lớn, lời tóm tắt, nút Tiếp theo.
	 *  - Đọc Kinh Thánh: văn bản liền mạch có tiêu đề từng sự kiện; tranh và bản đồ nhỏ đi theo.
	 * Hành trình (danh sách sự kiện theo hồi) mở dạng ngăn kéo / tấm trượt. Mọi phần đọc cùng một Journey.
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
	type Mode = 'story' | 'read';
	const MODE_KEY = 'reading-mode';
	let mode = $state<Mode>('story');
	let mounted = $state(false);
	/** Điện thoại (dọc hoặc ngang). */
	let mobile = $state(false);
	let journeyOpen = $state(false);
	let paletteOpen = $state(false);
	let stageView = $state<StageView>('scene');

	/** Chế độ Đọc (màn hình rộng): phần Chi tiết hiện tại chỗ văn bản. */
	let detailOpen = $state(false);
	const hasDetail = $derived(!!book.explain[current.id]);
	$effect(() => {
		if (!hasDetail || mode !== 'read' || mobile) detailOpen = false;
	});

	function setMode(m: Mode) {
		mode = m;
		try {
			localStorage.setItem(MODE_KEY, m);
		} catch {}
	}
	const modes = $derived([
		{ value: 'story' as const, label: t('modeStory'), icon: 'image' as const },
		{ value: 'read' as const, label: mobile ? t('modeReadShort') : t('modeRead'), icon: 'book-open' as const }
	]);

	// Khôi phục sau khi mount để HTML prerender khớp lúc hydrate: URL được ưu tiên hơn lần xem trước.
	let restored = $state(false);
	onMount(() => {
		const phone = matchMedia('(max-width: 767px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
		const sync = () => (mobile = phone.matches);
		sync();
		phone.addEventListener('change', sync);
		try {
			if (localStorage.getItem(MODE_KEY) === 'read') mode = 'read';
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
			// Liên kết chia sẻ một câu: mở chế độ Đọc để thấy câu đó (không ghi đè chế độ đã chọn).
			mode = 'read';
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
		return () => phone.removeEventListener('change', sync);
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
		if (hit.kind === 'verse') {
			// Tìm theo câu: mở chế độ Đọc rồi cuộn tới đúng câu.
			setMode('read');
			tick().then(() => reader?.revealVerse(hit.c, hit.v));
		} else journey.goto(hit.event);
	}

	/** Phím tắt toàn trang: ⌘K tìm, Cách = tự chạy/dừng, ←/→ = sự kiện trước/sau, Home/End, [ = hành trình. */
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
		else if (e.key === '[') journeyOpen = !journeyOpen;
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

{#snippet stage(chrome: boolean)}
	{#if mounted}
		<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} bind:view={stageView} compact={mobile} {chrome} />
	{/if}
{/snippet}

<div class="workspace" class:mobile data-mode={mode}>
	<header class="bar">
		<div class="side start">
			{#if library.length}
				<a href="/" class="back" aria-label={t('backShelf')}>
					<Icon name="chevron-left" size={20} />
					<span>{t('shelf')}</span>
				</a>
				{#if !mobile}<BookSwitcher current={book.meta.id} title={book.meta.title} {library} />{/if}
			{:else if !mobile}
				<span class="book-title">{book.meta.title}</span>
			{/if}
		</div>
		<div class="modes">
			<Segmented label={t('modes')} options={mobile ? modes.map(({ value, label }) => ({ value, label })) : modes} value={mode} onchange={setMode} />
		</div>
		<div class="side end">
			{#if mode === 'read' && !mobile}
				<TranslationPicker book={bundle.meta.id} text={bookText} onretry={retryText} />
			{/if}
			{#if !mobile}
				<button type="button" class="journey-btn" onclick={() => (journeyOpen = true)} aria-keyshortcuts="[">
					<Icon name="list" size={18} />
					{t('journeyTitle')}
				</button>
			{/if}
			<IconButton icon="search" label={t('search')} onclick={() => (paletteOpen = true)} aria-keyshortcuts="Control+K Meta+K" />
			<SettingsMenu />
		</div>
	</header>

	{#if mode === 'story'}
		<main class="story">
			<section class="stage-box" aria-label={t('stageLabel')}>{@render stage(true)}</section>
			<section class="card-box">
				<StoryCard bundle={book} {journey} text={bookText.text} translation={translation?.abbr ?? ''} onread={() => setMode('read')} compact={mobile} />
			</section>
		</main>
		<StoryNav bundle={book} {journey} compact={mobile} onjourney={() => (journeyOpen = true)} />
	{:else}
		<main class="read">
			{#if mobile}
				<div class="strip"><NowReading bundle={book} {journey} strip onstory={() => setMode('story')} /></div>
			{/if}
			<section class="text-box" aria-label={t('readBible')}>
				{#if detailOpen}
					<div class="detail-view">
						<div class="detail-bar">
							<button type="button" onclick={() => (detailOpen = false)}>
								<Icon name="chevron-left" size={18} />
								{t('backToText')}
							</button>
							<span>{current.title}</span>
						</div>
						<div class="detail-stage">
							<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} view="detail" chrome={false} pip={false} />
						</div>
					</div>
				{/if}
				{#if mobile}
					<div class="m-translation"><TranslationPicker book={bundle.meta.id} text={bookText} onretry={retryText} /></div>
				{/if}
				{#if bookText.loading}
					<div class="loading" role="status">
						<span class="progress" style:width="{(bookText.loading.done / bookText.loading.total) * 100}%"></span>
						<span>{t('translationLoading', { t: catalog.info(bookText.loading.id)?.abbr ?? 'YouVersion', d: bookText.loading.done, n: bookText.loading.total })}</span>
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
			{#if !mobile}
				<div class="aside-box">
					<NowReading bundle={book} {journey} onstory={() => setMode('story')} ondetail={() => (detailOpen = !detailOpen)} {detailOpen}>
						{#snippet media()}
							{#if mounted}<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} view="scene" chrome={false} pip={false} />{/if}
						{/snippet}
						{#snippet map()}
							{#if mounted}<MapView bundle={book} {journey} {basemap} {workerUrl} compact />{/if}
						{/snippet}
					</NowReading>
				</div>
			{/if}
		</main>
	{/if}
</div>

<Sheet bind:open={journeyOpen} side={mobile ? 'bottom' : 'left'} label={t('journeyTitle')} width={380}>
	{#snippet children({ close })}
		<div class="journey">
			<header>
				<div>
					<h2>{t('journeyTitle')}</h2>
					<p>{t('journeyProgress', { b: book.meta.title, i: journey.index + 1, n: book.events.length })}</p>
				</div>
				<IconButton icon="x" label={t('close')} variant="soft" onclick={close} />
			</header>
			<Outline bundle={book} {journey} onpick={close} />
		</div>
	{/snippet}
</Sheet>
<CommandPalette bind:open={paletteOpen} index={searchIndex} onselect={onSearch} />

<style>
	.workspace {
		display: flex;
		flex-direction: column;
		height: 100dvh;
		background: var(--bg);
	}
	/* ---- Thanh trên ---- */
	.bar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 12px;
		padding: 10px clamp(12px, 2.5vw, 28px);
	}
	.side {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
	}
	.end {
		justify-content: flex-end;
	}
	.back {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: 4px;
		min-height: 44px;
		padding: 0 12px 0 6px;
		border-radius: 999px;
		color: var(--text-2);
		font-weight: 500;
		text-decoration: none;
	}
	.back:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.book-title {
		font: 700 1.0625rem/1.2 var(--font-serif);
	}
	.modes :global(.seg) {
		background: var(--surface-3);
		padding: 4px;
	}
	.modes :global(.seg button) {
		min-height: 40px;
		padding: 0 18px;
		font-size: 0.9375rem;
		font-weight: 600;
	}
	.journey-btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 16px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: 600 0.9375rem var(--font-ui);
		cursor: pointer;
	}
	.journey-btn:hover {
		background: var(--surface-2);
	}

	/* ---- Câu chuyện ---- */
	.story {
		display: flex;
		flex: 1;
		gap: 24px;
		min-height: 0;
		padding: 4px clamp(12px, 2.5vw, 28px) 20px;
	}
	.stage-box {
		position: relative;
		flex: 1.6 1 0;
		min-width: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 28px;
		background: var(--paper);
	}
	.stage-box > :global(.stage) {
		position: absolute;
		inset: 0;
	}
	.card-box {
		flex: 1 1 0;
		min-width: 340px;
		max-width: 520px;
		overflow-y: auto;
		border: 1px solid var(--border);
		border-radius: 28px;
		background: var(--surface);
	}

	/* ---- Đọc ---- */
	.read {
		display: flex;
		flex: 1;
		justify-content: center;
		gap: 32px;
		min-height: 0;
		padding: 4px clamp(12px, 2.5vw, 28px) 0;
	}
	.text-box {
		position: relative;
		display: flex;
		flex: 1 1 720px;
		flex-direction: column;
		max-width: 780px;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-bottom: 0;
		border-radius: 28px 28px 0 0;
		background: var(--surface);
	}
	/* Chi tiết phủ lên chỗ văn bản; văn bản vẫn giữ bên dưới để không mất vị trí đang đọc. */
	.detail-view {
		position: absolute;
		inset: 0;
		z-index: 5;
		display: flex;
		flex-direction: column;
		background: #12100d;
	}
	.detail-bar {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 12px;
		color: #efe6d2;
	}
	.detail-bar button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 40px;
		padding: 0 14px 0 8px;
		border: 1px solid rgb(255 255 255 / 0.22);
		border-radius: 999px;
		background: transparent;
		color: inherit;
		font: 600 0.875rem var(--font-ui);
		cursor: pointer;
	}
	.detail-bar button:hover {
		background: rgb(255 255 255 / 0.08);
	}
	.detail-bar span {
		overflow: hidden;
		font: 600 0.9375rem var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.detail-stage {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.detail-stage > :global(.stage) {
		position: absolute;
		inset: 0;
	}
	.detail-stage :global(.detail .explain) {
		padding-top: 0.875rem;
	}
	.text-box :global(.reader) {
		flex: 1;
		min-height: 0;
		padding-inline: clamp(20px, 4vw, 48px);
	}
	.aside-box {
		flex: 0 0 340px;
		overflow-y: auto;
		padding-bottom: 24px;
	}
	.loading {
		position: relative;
		padding: 0.5rem 1.5rem;
		border-bottom: 1px solid var(--border);
		background: var(--surface-2);
		font: 500 0.75rem/1.3 var(--font-ui);
		color: var(--text-2);
	}
	.loading .progress {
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
		font: 500 0.8125rem/1.4 var(--font-ui);
		color: var(--text-2);
	}
	.notice span {
		flex: 1;
	}
	.notice button {
		flex: none;
		min-height: 36px;
		padding: 0 0.875rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: 600 0.8125rem/1.3 var(--font-ui);
		cursor: pointer;
	}

	/* ---- Hành trình ---- */
	.journey {
		display: flex;
		flex-direction: column;
		height: 100%;
		max-height: inherit;
	}
	.journey header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 18px 16px 8px 20px;
	}
	.journey h2 {
		margin: 0;
		font: 700 1.375rem/1.2 var(--font-serif);
	}
	.journey p {
		margin: 2px 0 0;
		font-size: 0.8125rem;
		color: var(--text-2);
	}
	.journey :global(.outline .head) {
		display: none;
	}
	.journey :global(.outline) {
		flex: 1;
		min-height: 0;
	}

	/* ---- Màn hình vừa: tranh trên, thẻ dưới; bỏ thẻ bên cạnh khi đọc ---- */
	@media (max-width: 1100px) {
		.story {
			flex-direction: column;
			overflow-y: auto;
		}
		.stage-box {
			flex: none;
			height: 52vh;
			min-height: 340px;
		}
		.card-box {
			flex: none;
			max-width: none;
			min-width: 0;
			overflow: visible;
		}
		.aside-box {
			display: none;
		}
	}

	/* ---- Điện thoại ---- */
	.mobile .bar {
		grid-template-columns: auto 1fr auto;
		gap: 4px;
		padding: 6px 6px 6px 2px;
	}
	.mobile .back {
		padding: 0;
		width: 44px;
		justify-content: center;
	}
	.mobile .back span {
		display: none;
	}
	.mobile .modes {
		display: flex;
		justify-content: center;
	}
	.mobile .modes :global(.seg button) {
		min-height: 38px;
		padding: 0 14px;
		font-size: 0.875rem;
	}
	.mobile .story {
		flex-direction: column;
		gap: 0;
		padding: 0;
		overflow: hidden;
	}
	.mobile .stage-box {
		flex: none;
		height: clamp(220px, 38svh, 340px);
		min-height: 0;
		border: 0;
		border-radius: 0;
	}
	.mobile .card-box {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		border: 0;
		border-radius: 0;
	}
	.mobile .read {
		flex-direction: column;
		gap: 8px;
		padding: 0;
	}
	.mobile .strip {
		padding: 0 12px;
	}
	.mobile .text-box {
		flex: 1;
		max-width: none;
		border: 0;
		border-top: 1px solid var(--border);
		border-radius: 0;
	}
	.mobile .text-box :global(.reader) {
		padding-inline: 1.125rem;
	}
	.m-translation {
		display: flex;
		justify-content: flex-end;
		padding: 8px 12px 0;
	}
	/* Điện thoại ngang: tranh bên trái, thẻ bên phải. */
	@media (max-height: 520px) and (orientation: landscape) {
		.mobile .story {
			flex-direction: row;
		}
		.mobile .stage-box {
			flex: 1 1 50%;
			height: auto;
		}
		.mobile .card-box {
			flex: 1 1 50%;
		}
	}
</style>
