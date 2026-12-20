<script lang="ts">
	import { onMount, onDestroy, tick, untrack, type ComponentProps } from 'svelte';
	import MapView from '#lib/features/stage/MapView.svelte';
	import Stage, { type StageView } from '#lib/features/stage/Stage.svelte';
	import Reader from '#lib/features/reader/Reader.svelte';
	import Outline from '#lib/features/outline/Outline.svelte';
	import Thread from '#lib/features/journey/Thread.svelte';
	import RoutePicker from '#lib/features/stage/RoutePicker.svelte';
	import SettingsMenu from '#lib/features/shell/SettingsMenu.svelte';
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
	import { actRanges, placeOf, refLabel } from '#lib/content/resolve.ts';
	import { localize } from '#lib/content/localize.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

	/**
	 * Một sách = một cuốn sách minh họa cuộn liền mạch. Tranh nằm ngay trong dòng chữ, mở đầu mỗi sự kiện;
	 * bản đồ, nơi chốn và nhân vật là ghi chú bên lề, đổi theo đoạn đang đọc; hành trình là sợi chỉ chạy dọc
	 * mép trang. Tranh lớn, bản đồ lớn và phần Chi tiết mở trong một tấm phủ. Mọi phần đọc cùng một Journey.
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
			goTo: t('searchGoTo'),
			bookName
		})
	);
	let pin = $state<persist.Pin | null>(null);
	/** Câu ở dòng đọc (khôi phục lúc mở, cập nhật khi cuộn). */
	let anchor = $state<persist.Anchor | null>(null);
	let anchorStart = $state<persist.Anchor | null>(null);
	let reader = $state<Reader>();

	// ---- Bố cục ----
	// Bố cục theo bề rộng do CSS quyết định (media query), nên trang prerender hiện đúng ngay từ đầu.
	// Trước khi mount, cả lề lẫn thanh dưới đều có trong HTML; sau khi mount, phần không dùng được gỡ khỏi DOM.
	let mounted = $state(false);
	/** Điện thoại (dọc hoặc ngang): sợi chỉ nằm ngang, không có lề. */
	let mobile = $state(false);
	/** Đủ rộng để có cột ghi chú bên lề. */
	let wide = $state(false);
	let journeyOpen = $state(false);
	let paletteOpen = $state(false);
	/** Tấm phủ xem lớn: tranh, bản đồ hoặc Chi tiết. */
	let plateOpen = $state(false);
	let stageView = $state<StageView>('scene');
	const hasDetail = $derived(!!book.explain[current.id]);
	const place = $derived(placeOf(book, current, journey.hypothesis));
	const people = $derived(current.characters.map((id) => book.characters[id]?.name).filter(Boolean));
	const CERTAINTY = $derived<Record<string, string>>({ low: t('certLow'), region: t('certRegion') });

	// Ghi chú bên lề: đang ở phần nào của sách, sự kiện liền trước và liền sau.
	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	const acts = $derived(actRanges(book));
	const actAt = $derived(acts.findIndex((a) => journey.index >= a.from && journey.index <= a.to));
	const act = $derived(actAt >= 0 ? acts[actAt] : undefined);
	const actLabel = $derived(act ? t('actOf', { i: ROMAN[actAt] ?? actAt + 1, n: ROMAN[acts.length - 1] ?? acts.length }) : '');
	const prevEvent = $derived(journey.index > 0 ? book.events[journey.index - 1] : undefined);
	const nextEvent = $derived(journey.index < journey.max ? book.events[journey.index + 1] : undefined);

	/** Người đọc đã rời trang tựa chưa: 0 = đầu sách, 1 = vừa cuộn, 2 = đã vào bài. Dòng đầu trang chỉ hiện khi đã vào bài. */
	// svelte-ignore state_referenced_locally
	let depth = $state(startIdx > 0 ? 2 : 0);
	const inText = $derived(depth === 2 || journey.index > 0);
	/** Lời nhắc "cuộn để đi theo hành trình" ở trang tựa: chỉ cho tới lần cuộn đầu tiên trên máy này. */
	const CUE_KEY = 'scroll-cue-seen';
	let cue = $state<'off' | 'on' | 'gone'>('off');
	function onPageScroll(e: Event) {
		const el = e.target as HTMLElement;
		if (!el.classList?.contains('reader')) return;
		const y = el.scrollTop;
		const d = y < 24 ? 0 : y < el.clientHeight * 0.5 ? 1 : 2;
		if (d === depth) return;
		depth = d;
		if (d > 0 && cue === 'on') {
			cue = 'gone';
			try {
				localStorage.setItem(CUE_KEY, '1');
			} catch {}
		}
	}

	function openPlate(view: StageView, event = journey.index) {
		if (event !== journey.index) journey.goto(event);
		stageView = view;
		plateOpen = true;
	}

	// Khôi phục sau khi mount để HTML prerender khớp lúc hydrate: URL được ưu tiên hơn lần xem trước.
	let restored = $state(false);
	onMount(() => {
		const phone = matchMedia('(max-width: 767px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
		const roomy = matchMedia('(min-width: 1080px)');
		const sync = () => {
			mobile = phone.matches;
			wide = roomy.matches && !phone.matches;
		};
		sync();
		phone.addEventListener('change', sync);
		roomy.addEventListener('change', sync);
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
		if (!link) anchor = anchorStart = persist.anchorOf(s);
		if (s.h) journey.hypothesis = s.h;
		if (s.r) journey.setRate(s.r);
		const i = s.e ? bundle.events.findIndex((e) => e.id === s.e) : -1;
		if (i > 0) journey.goto(i);
		restored = true;
		// Lời nhắc cuộn: chỉ ở trang tựa, và chỉ khi người đọc chưa từng cuộn một cuốn nào.
		try {
			if (journey.index === 0 && !link && !localStorage.getItem(CUE_KEY)) cue = 'on';
		} catch {}
		// Bản dịch: tải lại khi người đọc đổi bản hoặc đổi ngôn ngữ (với lựa chọn "tự động").
		const stopRoot = $effect.root(() => {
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
			stopRoot();
			phone.removeEventListener('change', sync);
			roomy.removeEventListener('change', sync);
		};
	});

	const savedEvent = $derived(current.id);
	const snapshot = () => ({ e: savedEvent, h: journey.hypothesis, r: journey.rate, ...anchor });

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
		if (hit.kind === 'reference') {
			navigate(`/${hit.book}?v=${hit.c}:${hit.v}`);
			return;
		}
		if (hit.kind === 'book') {
			navigate(`/${hit.book}`);
			return;
		}
		if (hit.kind === 'verse') {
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
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || paletteOpen || plateOpen) return;
		const t = e.target as HTMLElement | null;
		// Sự kiện phím có thể tới thẳng window (không phải phần tử), nên closest có thể không tồn tại.
		if (t?.closest?.('input, textarea, select, [contenteditable], [role="slider"], dialog')) return;
		if (e.key === ' ' && t?.closest?.('button, a')) return;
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

<div class="book">
	<header class="masthead">
		<div class="side">
			{#if library.length}
				<a href="/" class="back" aria-label={t('backShelf')}>
					<Icon name="chevron-left" size={18} />
					<span>{t('shelf')}</span>
				</a>
				{#if !mounted || !mobile}<span class="switch"><BookSwitcher current={book.meta.id} title={book.meta.title} {library} /></span>{/if}
			{:else}
				<span class="book-title">{book.meta.title}</span>
			{/if}
			<span class="short" aria-hidden="true">{book.meta.shortTitle}</span>
		</div>
		<p class="running" class:in={inText} aria-hidden="true">
			<span class="orn"></span>
			{#key current.id}
				<span class="rh swap"><b>{journey.index + 1}</b><span>{current.title}</span></span>
			{/key}
		</p>
		<div class="side end">
			<TranslationPicker book={bundle.meta.id} text={bookText} onretry={retryText} />
			<IconButton icon="search" label={t('search')} onclick={() => (paletteOpen = true)} aria-keyshortcuts="Control+K Meta+K" />
			<SettingsMenu />
		</div>
	</header>
	{#if !mounted || mobile}<Thread bundle={book} {journey} flat />{/if}

	<div class="body">
		{#if !mounted || !mobile}<Thread bundle={book} {journey} onjourney={() => (journeyOpen = true)} />{/if}

		<main class="page" id="main" tabindex="-1" onscrollcapture={onPageScroll}>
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
			<Reader bind:this={reader} bundle={book} {journey} text={bookText.text} {marks} {pin} anchor={anchorStart} onanchor={(a) => (anchor = a)} ready={restored} {translation} boilFps={mobile ? 0 : quality.preset.boilFps} onplate={(i) => openPlate('scene', i)} />
			{#if cue !== 'off'}
				<p class="cue" class:gone={cue === 'gone'} aria-hidden={cue === 'gone'}><span>{t('scrollCue')}</span></p>
			{/if}
		</main>

		{#if !mounted || wide}
			<aside class="margin" aria-label={t('margin')}>
				<div class="notes">
					<div class="act">
						<p class="label">
							<span>{act ? actLabel : t('journeyTitle')}</span>
							<span class="count">{journey.index + 1} / {book.events.length}</span>
						</p>
						{#if act}
							{#key actAt}<p class="act-name swap">{act.act.title}</p>{/key}
							<p class="pips" aria-hidden="true">
								{#each { length: act.to - act.from + 1 } as _, k (k)}
									<i class:done={act.from + k < journey.index} class:now={act.from + k === journey.index}></i>
								{/each}
							</p>
						{/if}
					</div>

					<div class="map-box">
						<button type="button" class="map" onclick={() => openPlate('map')} aria-label={t('bigMap')}>
							<span class="map-in" inert>{#if mounted && wide}<MapView bundle={book} {journey} {basemap} {workerUrl} compact />{/if}</span>
						</button>
						<button type="button" class="auto" onclick={() => journey.toggle()} aria-pressed={journey.playing} aria-keyshortcuts="Space">
							<span class="ring"><Icon name={journey.playing ? 'pause' : 'play'} size={13} fill={!journey.playing} stroke={journey.playing ? 2.4 : 0} /></span>
							{t('autoplay')}
						</button>
					</div>

					{#if place}
						<dl class="where">
							<div>
								<dt>{t('where')}</dt>
								{#key place.name}
									<dd class="big place">{place.name}{#if CERTAINTY[place.certainty]}<small>{CERTAINTY[place.certainty]}</small>{/if}</dd>
								{/key}
								{#if book.meta.hypotheses.length > 1}
									<dd class="route"><RoutePicker hypotheses={book.meta.hypotheses} {journey} /></dd>
								{/if}
							</div>
						</dl>
						{#key place.name}<span class="rule" aria-hidden="true"></span>{/key}
					{/if}
					<dl>
						{#if people.length}
							<div>
								<dt>{t('who')}</dt>
								{#key current.id}<dd class="swap">{people.join(', ')}</dd>{/key}
							</div>
						{/if}
						<div>
							<dt>{t('passage')}</dt>
							{#key current.id}<dd class="swap">{refLabel(book.meta.abbr, current.refs)}</dd>{/key}
						</div>
					</dl>
					{#if hasDetail}
						<button type="button" class="more" onclick={() => openPlate('detail')}><Icon name="layers" size={17} />{t('detailOpen')}</button>
					{/if}
				</div>

				<nav class="turn" aria-label={t('turnLabel')}>
					{#if prevEvent}
						<button type="button" class="prev" onclick={() => journey.prev()} aria-label={t('prevEvent', { t: prevEvent.title })}>
							<Icon name="chevron-left" size={16} />
							{#key prevEvent.id}<span class="swap"><b>{journey.index}</b>{prevEvent.title}</span>{/key}
						</button>
					{/if}
					{#if nextEvent}
						<button type="button" class="next" onclick={() => journey.next()} aria-label={t('nextEvent', { t: nextEvent.title })}>
							<small>{t('nextShort')}</small>
							{#key nextEvent.id}<strong class="swap"><b>{journey.index + 2}</b>{nextEvent.title}</strong>{/key}
							<Icon name="arrow-right" size={18} />
						</button>
					{:else}
						<button type="button" class="next" onclick={() => journey.goto(0)}>
							<small>{t('lastEvent')}</small>
							<strong>{t('backToStart')}</strong>
							<Icon name="chevron-up" size={18} />
						</button>
					{/if}
				</nav>
			</aside>
		{/if}
	</div>

	{#if !mounted || !wide}
		<nav class="dock" aria-label={t('turnLabel')}>
			<button type="button" class="d-turn" onclick={() => journey.prev()} disabled={!prevEvent} aria-label={prevEvent ? t('prevEvent', { t: prevEvent.title }) : t('prevShort')}>
				<Icon name="chevron-left" size={22} />
				{#if prevEvent}
					<span class="d-txt"><small>{t('prevShort')}</small>{#key prevEvent.id}<em class="swap">{prevEvent.title}</em>{/key}</span>
				{/if}
			</button>
			<button type="button" class="where-btn" onclick={() => openPlate('map')}>
				<Icon name="map" size={19} />
				<span class="w-txt">
					<small>
						<b>{journey.index + 1} / {book.events.length}</b>
						{#if act}<i class="w-act">{act.act.title}</i>{/if}
						{#if place}<i class="w-place">{place.name}</i>{/if}
					</small>
					{#key current.id}
						<strong class="swap"><span class="w-title">{current.title}</span><span class="w-where">{place?.name ?? current.title}</span></strong>
					{/key}
				</span>
				<span class="sr-only">{t('bigMap')}</span>
			</button>
			<button
				type="button"
				class="sq d-auto"
				onclick={() => journey.toggle()}
				aria-pressed={journey.playing}
				aria-label={t('autoplay')}
				aria-keyshortcuts="Space"
				title={journey.playing ? t('autoplayStop') : t('autoplay')}
			>
				<span><Icon name={journey.playing ? 'pause' : 'play'} size={17} fill={!journey.playing} stroke={journey.playing ? 2.2 : 0} /></span>
			</button>
			{#if journey.playing}
				<button type="button" class="sq d-list" onclick={() => journey.stop()} aria-label={t('autoplayStop')}><span class="on"><Icon name="pause" size={18} stroke={2.2} /></span></button>
			{:else}
				<button type="button" class="sq d-list" onclick={() => (journeyOpen = true)} aria-label={t('openJourney')}><Icon name="list" size={21} /></button>
			{/if}
			<button type="button" class="d-turn fwd" onclick={() => journey.next()} disabled={!nextEvent} aria-label={nextEvent ? t('nextEvent', { t: nextEvent.title }) : t('nextShort')}>
				{#if nextEvent}
					<span class="d-txt"><small>{t('nextShort')}</small>{#key nextEvent.id}<em class="swap">{nextEvent.title}</em>{/key}</span>
				{/if}
				<Icon name="chevron-right" size={22} />
			</button>
		</nav>
	{/if}
</div>

<Sheet bind:open={plateOpen} side={mobile ? 'bottom' : 'full'} label={t('stageLabel')} width={1180}>
	{#snippet children({ close })}
		<div class="lightbox">
			<header>
				<b>{journey.index + 1}</b>
				<div class="lb-title">
					<h2>{current.title}</h2>
					{#if place}<p>{place.name}</p>{/if}
				</div>
				<IconButton icon="x" label={t('close')} variant="soft" onclick={close} />
			</header>
			<div class="lightbox-stage">
				<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} bind:view={stageView} compact={mobile} />
			</div>
		</div>
	{/snippet}
</Sheet>

<Sheet bind:open={journeyOpen} side={mobile ? 'bottom' : 'left'} label={t('journeyTitle')} width={380}>
	{#snippet children({ close })}
		<div class="journey">
			<header>
				<h2>{t('journeyTitle')}</h2>
				{#if mobile}
					<button
						type="button"
						class="j-auto"
						aria-pressed={journey.playing}
						onclick={() => {
							journey.toggle();
							close();
						}}
					>
						<Icon name={journey.playing ? 'pause' : 'play'} size={15} fill={!journey.playing} stroke={journey.playing ? 2.2 : 0} />{t('autoplay')}
					</button>
				{/if}
				<IconButton icon="x" label={t('close')} variant="soft" onclick={close} />
			</header>
			<Outline bundle={book} {journey} onpick={close} />
		</div>
	{/snippet}
</Sheet>
<CommandPalette bind:open={paletteOpen} index={searchIndex} onselect={onSearch} />

<style>
	/*
	 * Ba bố cục, chọn bằng media query (không dựa vào JS để trang prerender không giật):
	 *   mặc định (máy tính bảng, laptop nhỏ): sợi chỉ | trang, thanh dưới mang nơi chốn và sự kiện trước/sau;
	 *   từ 1080px: sợi chỉ | trang | lề ghi chú, không có thanh dưới;
	 *   điện thoại (hẹp hơn 768px, hoặc nằm ngang và thấp): chỉ có trang, sợi chỉ nằm ngang, thanh dưới gọn.
	 */
	.book { --mx:clamp(18px,2vw,28px); display:flex; flex-direction:column; height:100dvh; background:var(--desk); }
	.book > :global(.flat) { display:none; }

	/* Chữ đổi theo sự kiện: hiện lên như mực vừa in, không nhảy. */
	.swap { animation:ink-in .32s var(--ease) both; }
	@keyframes ink-in { from { opacity:0; translate:0 var(--rise,5px); } }
	/* Vòng focus bằng mực cho mọi nút và liên kết của khung trang. */
	a:focus-visible, button:focus-visible { outline:2px solid var(--text); outline-offset:2px; }
	.dock button:focus-visible, .turn button:focus-visible { outline-offset:-3px; }

	/* ---- Đầu trang: như dòng đầu trang của một cuốn sách in ---- */
	.masthead { position:relative; z-index:60; display:grid; grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr); align-items:center; gap:16px; flex:none; height:64px; padding:0 max(clamp(12px,2.5vw,26px),env(safe-area-inset-right,0px)) 0 max(clamp(12px,2.5vw,26px),env(safe-area-inset-left,0px)); border-bottom:1px solid color-mix(in srgb,var(--border) 72%,transparent); background:color-mix(in srgb,var(--surface) 92%,transparent); backdrop-filter:blur(18px) saturate(1.15); }
	.side { display:flex; align-items:center; gap:4px; min-width:0; }
	.end { justify-content:flex-end; }
	.back { display:inline-flex; flex:none; align-items:center; gap:2px; min-height:44px; padding:0 10px 0 4px; border-radius:2px; color:var(--text-2); font:500 0.875rem var(--font-ui); text-decoration:none; }
	.back:hover { color:var(--text); }
	.back:hover span { text-decoration:underline; text-underline-offset:4px; text-decoration-thickness:1px; }
	.switch { display:flex; min-width:0; }
	.book-title { font:650 1.05rem/1.3 var(--font-serif); }
	.short { display:none; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:700 1.0625rem/1.4 var(--font-serif); }
	/* Giữa: ở trang tựa chỉ là một dấu trang trí; vào bài thì hiện số và tên sự kiện đang đọc. */
	.running { display:grid; place-items:center; min-width:0; margin:0; }
	.running > * { grid-area:1 / 1; transition:opacity .3s var(--ease); }
	.orn { width:7px; height:7px; background:var(--rubric); rotate:45deg; }
	.running.in .orn { opacity:0; }
	.rh { display:flex; align-items:baseline; gap:10px; max-width:100%; min-width:0; font:italic 500 0.9375rem/1.5 var(--font-serif); color:var(--text-2); }
	.running:not(.in) .rh { opacity:0; animation:none; }
	.rh b { flex:none; font:600 0.6875rem/1 var(--font-ui); font-style:normal; letter-spacing:.14em; color:var(--rubric); }
	.rh span { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }

	/* ---- Thân: sợi chỉ | trang sách | lề ---- */
	.body { display:grid; grid-template-columns:auto minmax(0,1fr); flex:1; min-height:0; }
	.body > :global(.thread) { border-right:1px solid var(--border); background:color-mix(in srgb,var(--surface-2) 88%,transparent); }
	.page { position:relative; display:flex; flex-direction:column; min-width:0; min-height:0; outline:none; background:var(--surface); box-shadow:0 0 40px -28px rgb(0 0 0 / .65); }
	.page :global(.reader) { flex:1; min-height:0; }

	/* Lời nhắc ở trang tựa: một mẩu giấy nhỏ thò lên từ mép dưới trang, một dòng nghiêng và một nét kẻ đang vẽ xuống; người đọc cuộn là nó tụt xuống. */
	.cue { position:absolute; z-index:3; left:50%; bottom:0; display:flex; align-items:center; gap:12px; max-width:calc(100% - 24px); margin:0; padding:8px 18px 9px 16px; border:1px solid var(--border-strong); border-bottom:0; border-radius:3px 3px 0 0; background:var(--surface); box-shadow:var(--shadow-sm); font:italic 400 0.9375rem/1.5 var(--font-serif); color:var(--text-2); white-space:nowrap; pointer-events:none; translate:-50% 0; transition:opacity .3s var(--ease), translate .3s var(--ease); animation:tab-up .35s var(--ease) .9s both; }
	.cue span { overflow:hidden; text-overflow:ellipsis; }
	.cue::before { content:''; flex:none; width:1.5px; height:18px; background:var(--rubric); transform-origin:top; animation:draw-down 2.4s var(--ease) 1.4s infinite both; }
	.cue.gone { opacity:0; translate:-50% 100%; }
	@keyframes tab-up { from { opacity:0; translate:-50% 100%; } }
	@keyframes draw-down { 0% { transform:scaleY(0); opacity:1; } 55% { transform:scaleY(1); opacity:1; } 100% { transform:scaleY(1); opacity:0; } }

	/* ---- Ghi chú bên lề ---- */
	.margin { display:none; flex-direction:column; min-height:0; border-left:1px solid var(--border); background:color-mix(in srgb,var(--surface-2) 90%,var(--accent) 10%); }
	.notes { display:flex; flex-direction:column; gap:22px; flex:1; min-height:0; overflow-y:auto; padding:26px var(--mx) 28px; scrollbar-width:thin; -webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 22px),transparent); mask-image:linear-gradient(to bottom,#000 calc(100% - 22px),transparent); }
	.label, dt { margin:0; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:.14em; text-transform:uppercase; color:var(--rubric); }
	.label { display:flex; align-items:baseline; justify-content:space-between; gap:12px; }
	.count { flex:none; letter-spacing:.06em; color:var(--text-2); font-variant-numeric:tabular-nums; }
	.act-name { margin:3px 0 0; font:600 1.125rem/1.3 var(--font-serif); letter-spacing:-.005em; }
	.pips { display:flex; gap:3px; margin:11px 0 0; }
	.pips i { flex:1; max-width:26px; height:3px; background:var(--border-strong); transition:background-color .3s var(--ease); }
	.pips .done { background:var(--text); }
	.pips .now { background:var(--fire); }

	/* Bản đồ: một tấm dán vào lề. Nút tự chạy nằm ngay dưới tấm bản đồ, vì thứ nó làm chuyển động chính là đường đi. */
	.map-box { flex:none; margin:2px 6px 0; }
	.map { position:relative; display:block; width:100%; aspect-ratio:16 / 11; max-height:30vh; padding:0; overflow:hidden; border:1px solid var(--border-strong); border-radius:12px; background:var(--surface-3); box-shadow:0 14px 28px -20px rgb(0 0 0 / .7); cursor:zoom-in; transition:translate .2s, border-color .2s, box-shadow .2s; }
	.map:hover { translate:0 -3px; border-color:var(--text); box-shadow:0 20px 36px -22px rgb(0 0 0 / .75); }
	/* Bản đồ thu nhỏ chỉ để nhìn: cả tấm là một nút mở bản đồ lớn, nên phần bên trong không nhận focus hay chuột. */
	.map-in, .map-in > :global(*) { position:absolute; inset:0; pointer-events:none; }
	.map:focus-visible { outline-offset:8px; }
	.auto { display:flex; align-items:center; gap:10px; min-height:44px; margin:10px 0 -12px -6px; padding:0 6px; border:0; background:none; color:var(--text-2); font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:.14em; text-transform:uppercase; cursor:pointer; }
	.ring { display:grid; place-items:center; flex:none; width:26px; height:26px; border:1px solid var(--border-strong); border-radius:50%; color:var(--text); transition:background-color .15s, color .15s, border-color .15s; }
	.auto:hover { color:var(--text); }
	.auto:hover .ring { border-color:var(--text); }
	.auto[aria-pressed='true'] { color:var(--text); }
	.auto[aria-pressed='true'] .ring { border-color:var(--text); background:var(--text); color:var(--surface-2); }

	dl { display:flex; flex-direction:column; gap:16px; margin:0; }
	dd { margin:3px 0 0; font:400 1rem/1.45 var(--font-serif); color:var(--text); }
	dd.big { font:600 1.375rem/1.25 var(--font-serif); letter-spacing:-.01em; }
	dd small { display:block; margin-top:3px; font:italic 400 0.875rem/1.4 var(--font-serif); letter-spacing:0; color:var(--text-2); }
	dd.route { margin-top:10px; }
	/* Đổi nơi chốn: tên nơi mới trồi lên, nét kẻ bên dưới được vẽ lại từ trái sang, để người đọc thấy mình vừa đi tiếp. */
	.place { animation:ink-in .35s var(--ease) both; --rise:8px; }
	.rule { flex:none; height:1px; margin:-4px 0; background:var(--border-strong); transform-origin:left; animation:draw .35s var(--ease) .08s both; }
	@keyframes draw { from { transform:scaleX(0); } }
	.more { display:flex; align-items:center; justify-content:center; gap:8px; flex:none; min-height:46px; border:1px solid var(--border-strong); border-radius:10px; background:color-mix(in srgb,var(--surface) 58%,transparent); color:var(--text); font:600 0.8125rem var(--font-ui); letter-spacing:.04em; cursor:pointer; transition:background-color .15s, color .15s, border-color .15s; }
	.more:hover { background:var(--text); color:var(--surface); }

	/* Chân lề: sự kiện trước (nhỏ) và sự kiện tiếp theo (mực đậm), gọi bằng chính tên của chúng. */
	.turn { display:flex; flex-direction:column; flex:none; padding:0 var(--mx) 14px; border-top:1px solid var(--border-strong); }
	.prev, .next { border:0; background:none; text-align:left; cursor:pointer; }
	.prev { display:flex; align-items:center; gap:6px; min-height:44px; margin-left:-4px; padding:0; border-bottom:1px solid var(--border); color:var(--text-2); font:italic 400 0.9375rem/1.3 var(--font-serif); }
	.prev span { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
	.prev b, .next b { margin-right:.6em; font:600 0.6875rem/1 var(--font-ui); font-style:normal; letter-spacing:.08em; }
	.prev:hover { color:var(--text); }
	.next { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; column-gap:12px; min-height:72px; padding:14px 0 4px; color:var(--text); }
	.next small { font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:.14em; text-transform:uppercase; color:var(--rubric); }
	.next strong { grid-column:1; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; line-clamp:2; overflow:hidden; font:600 1.0625rem/1.3 var(--font-serif); }
	.next b { color:var(--rubric); }
	.next :global(svg) { grid-area:1 / 2 / 3 / 3; color:var(--rubric); transition:translate .2s var(--ease); }
	.next:hover strong { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:4px; }
	.next:hover :global(svg) { translate:4px 0; }

	/* ---- Thanh dưới (không có lề): dòng chân trang. Máy tính bảng: trước | nơi chốn + tự chạy | tiếp theo ---- */
	.dock { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) auto minmax(0,1fr); align-items:stretch; flex:none; height:calc(64px + env(safe-area-inset-bottom,0px)); padding:0 max(8px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(8px,env(safe-area-inset-left,0px)); border-top:1px solid var(--border-strong); background:color-mix(in srgb,var(--surface) 92%,transparent); backdrop-filter:blur(16px); }
	.d-turn, .where-btn, .sq { border:0; background:none; color:var(--text); cursor:pointer; }
	.dock small { display:block; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:.12em; text-transform:uppercase; color:var(--text-2); }
	.d-turn { display:flex; align-items:center; gap:6px; min-width:0; padding:0 8px 0 4px; text-align:left; }
	.d-turn.fwd { justify-content:flex-end; padding:0 4px 0 8px; text-align:right; }
	.d-turn:disabled { opacity:.3; cursor:default; }
	.d-turn :global(svg) { color:var(--text-2); }
	.d-txt { display:flex; flex-direction:column; min-width:0; }
	.d-txt em { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:italic 400 0.9375rem/1.4 var(--font-serif); color:var(--text-2); }
	.d-turn:hover:not(:disabled) em { color:var(--text); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:3px; }
	.d-turn.fwd small { color:var(--rubric); }
	.d-turn.fwd em { color:var(--text); font-weight:500; }
	.where-btn { display:flex; align-items:center; gap:12px; min-width:0; padding:0 8px 0 16px; border-left:1px solid var(--border); text-align:left; }
	.where-btn > :global(svg) { flex:none; color:var(--rubric); }
	.w-txt { display:flex; flex-direction:column; min-width:0; }
	.where-btn small b { font-weight:600; letter-spacing:.06em; font-variant-numeric:tabular-nums; }
	.where-btn small i { font-style:normal; }
	.where-btn small i::before { content:'·'; margin:0 .5em; }
	.where-btn strong { display:block; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:600 1rem/1.4 var(--font-serif); }
	.where-btn:hover strong { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:3px; }
		.sq { display:grid; place-items:center; flex:none; width:52px; padding:0; }
	.sq span { display:grid; place-items:center; width:40px; height:40px; border:1px solid var(--border-strong); border-radius:50%; transition:background-color .15s, color .15s, border-color .15s; }
	.sq:hover span { border-color:var(--text); }
	.sq[aria-pressed='true'] span, .sq span.on { border-color:var(--text); background:var(--text); color:var(--surface); }
	.d-auto { width:60px; padding-right:8px; border-right:1px solid var(--border); }
	.w-place, .w-title, .sq.d-list { display:none; }

	/* ---- Tấm phủ xem lớn ---- */
	.lightbox { display:flex; flex-direction:column; height:100%; }
	.lightbox header { display:flex; align-items:center; gap:14px; flex:none; min-height:64px; padding:8px 12px 8px 24px; border-bottom:1px solid var(--border-strong); background:color-mix(in srgb,var(--surface) 92%,transparent); }
	.lightbox header > b { flex:none; font:600 0.75rem/1 var(--font-ui); letter-spacing:.12em; color:var(--rubric); }
	.lb-title { display:flex; align-items:baseline; gap:4px 14px; flex:1; min-width:0; }
	.lb-title h2 { margin:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:700 1.1875rem/1.35 var(--font-serif); letter-spacing:-.005em; }
	.lb-title p { flex:none; max-width:45%; margin:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:italic 400 0.9375rem/1.4 var(--font-serif); color:var(--text-2); }
	.lightbox-stage { position:relative; flex:1; min-height:0; }
	.lightbox-stage > :global(.stage) { position:absolute; inset:0; }

	/* ---- Thông báo bản dịch ---- */
	.loading { position:relative; flex:none; padding:8px 20px; overflow:hidden; background:var(--surface-2); font:500 0.8125rem var(--font-ui); color:var(--text-2); text-align:center; }
	.progress { position:absolute; left:0; bottom:0; height:2px; background:var(--text); transition:width .3s; }
	.notice { display:flex; align-items:center; justify-content:center; gap:12px; flex:none; margin:0; padding:8px 20px; background:var(--fire-soft); font:500 0.8125rem/1.4 var(--font-ui); }
	.notice button { flex:none; min-height:36px; padding:0 12px; border:1px solid var(--border-strong); border-radius:3px; background:var(--surface); cursor:pointer; }
	.notice button:hover { border-color:var(--text); }

	/* ---- Ngăn kéo Hành trình ---- */
	.journey { display:flex; flex-direction:column; height:100%; min-height:0; }
	.journey > header { display:flex; align-items:center; gap:12px; flex:none; padding:14px 12px 10px 22px; }
	.journey h2 { flex:1; min-width:0; margin:0; font:700 1.5rem/1.3 var(--font-serif); letter-spacing:-.01em; }
	.j-auto { display:inline-flex; align-items:center; gap:8px; flex:none; min-height:44px; padding:0 14px; border:1px solid var(--border-strong); border-radius:3px; background:none; color:var(--text); font:600 0.8125rem var(--font-ui); cursor:pointer; }
	.j-auto[aria-pressed='true'] { border-color:var(--text); background:var(--text); color:var(--surface); }
	.journey :global(.outline) { flex:1; min-height:0; }

	/* ---- Từ 1080px: có lề, không có thanh dưới ---- */
	@media (min-width:1080px) {
		.body { grid-template-columns:auto minmax(0,1fr) clamp(300px,24vw,370px); }
		.margin { display:flex; }
		.dock { display:none; }
	}
	/* Thanh dưới đang hiện thì báo chiều cao cho các lớp nổi (thông báo PWA) qua --dock-h trên <html>. */
	@media (max-width:1079.98px) {
		:global(html:has(nav.dock)) { --dock-h:60px; }
	}

	/* ---- Điện thoại ---- */
	@media (max-width:767px), (max-width:1024px) and (max-height:520px) and (orientation:landscape) {
		.book > :global(.flat) { display:block; }
		.body { grid-template-columns:minmax(0,1fr); }
		.body > :global(.thread), .switch, .book-title, .running { display:none; }
		.masthead { grid-template-columns:minmax(0,1fr) auto; gap:8px; height:52px; border-bottom:0; }
		.back { padding:0 4px; }
		.back span { display:none; }
		.short { display:block; }

		.dock { display:flex; align-items:center; height:calc(60px + env(safe-area-inset-bottom,0px)); padding-left:max(2px,env(safe-area-inset-left,0px)); padding-right:max(2px,env(safe-area-inset-right,0px)); }
		.d-turn, .d-turn.fwd { justify-content:center; flex:none; width:48px; height:48px; padding:0; }
		.d-turn :global(svg) { color:var(--text); }
		.d-txt, .d-auto, .w-act, .w-where { display:none; }
		.w-place, .w-title { display:inline; }
		.sq.d-list { display:grid; width:48px; height:48px; }
		.where-btn { flex:1; align-self:stretch; gap:10px; padding:0 8px 0 12px; border-right:1px solid var(--border); }
		.where-btn small { letter-spacing:.06em; text-transform:none; }
		.where-btn strong { font:italic 500 1rem/1.4 var(--font-serif); }

		.lightbox header { align-items:flex-start; gap:12px; padding:12px 8px 10px 18px; }
		.lightbox header > b { padding-top:.55em; }
		.lb-title { flex-direction:column; align-items:stretch; gap:0; }
		.lb-title p { max-width:none; }
		.journey > header { padding:12px 8px 6px 18px; }
		.journey h2 { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font-size:1.3125rem; }
		.j-auto { padding:0 12px; }
		.cue { font-size:0.875rem; }
	}
	/* Điện thoại nằm ngang: chiều cao quý, hai thanh thu lại còn 48 và 52px. */
	@media (max-width:1024px) and (max-height:520px) and (orientation:landscape) {
		.masthead { height:48px; }
		.dock { height:calc(52px + env(safe-area-inset-bottom,0px)); }
		:global(html:has(nav.dock)) { --dock-h:52px; }
	}

	@media (prefers-reduced-motion:reduce) {
		.swap, .place, .rule, .cue, .cue::before { animation:none; }
	}
</style>
