<script lang="ts">
	import { onMount, onDestroy, tick, untrack, type ComponentProps } from 'svelte';
	import MapView from '#lib/features/stage/MapView.svelte';
	import Stage, { type StageView } from '#lib/features/stage/Stage.svelte';
	import Reader from '#lib/features/reader/Reader.svelte';
	import Outline from '#lib/features/outline/Outline.svelte';
	import SettingsMenu from '#lib/features/shell/SettingsMenu.svelte';
	import CommandPalette from '#lib/features/search/CommandPalette.svelte';
	import { buildIndex, type LibraryBook, type SearchHit } from '#lib/features/search/search.ts';
	import TranslationPicker from '#lib/features/translation/TranslationPicker.svelte';
	import { BookText, catalog } from '#lib/features/translation/translations.svelte.ts';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { Journey } from '#lib/engine/journey.svelte.ts';
	import { Quality } from '#lib/engine/quality.svelte.ts';
	import * as persist from '#lib/engine/persist.ts';
	import { Marks } from '#lib/engine/marks.svelte.ts';
	import RoutePicker from '#lib/features/stage/RoutePicker.svelte';
	import { actRanges, placeOf, refLabel } from '#lib/content/resolve.ts';
	import { localize } from '#lib/content/localize.ts';
	import type { BookBundle } from '#lib/content/schema.ts';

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
	type Mode = 'journey' | 'story' | 'read';
	// svelte-ignore state_referenced_locally
	let mode = $state<Mode>(initialEvent ? 'story' : 'journey');
	let mounted = $state(false);
	/** Điện thoại (dọc hoặc ngang). */
	let mobile = $state(false);
	let journeyOpen = $state(false);
	let paletteOpen = $state(false);
	let stageView = $state<StageView>('scene');

	const en = $derived(settings.locale === 'en');
	const acts = $derived(actRanges(book));
	const here = $derived(placeOf(book, current, journey.hypothesis));
	const people = $derived(current.characters.map((id) => book.characters[id]?.name).filter(Boolean));
	let stopQuery = $state('');
	let replay = $state(0);
	let readingProgress = $state(1);
	function setMode(m: Mode) { journey.stop(); mode = m; }
	function pickStop(i: number) {
		journey.goto(i, true);
		mode = 'story';
		stageView = 'scene';
		journeyOpen = false;
		readingProgress = 1;
	}
	function replayScene() {
		replay++;
		journey.goto(journey.index, true);
	}
	onDestroy(() => journey.stop());

	// Khôi phục sau khi mount để HTML prerender khớp lúc hydrate: URL được ưu tiên hơn lần xem trước.
	let restored = $state(false);
	onMount(() => {
		const phone = matchMedia('(max-width: 767px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
		const sync = () => (mobile = phone.matches);
		sync();
		phone.addEventListener('change', sync);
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
		} else pickStop(hit.event);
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

{#snippet stops()}
	<div class="stop-list">
		<label class="stop-search"><Icon name="search" size={18} /><input bind:value={stopQuery} placeholder={en ? 'Find a story…' : 'Tìm câu chuyện…'} /></label>
		{#each acts as a (a.act.id)}
			{@const events = book.events.slice(a.from, a.to + 1).map((e, k) => ({ e, i: a.from + k })).filter(({e}) => !stopQuery || e.title.toLocaleLowerCase().includes(stopQuery.toLocaleLowerCase()))}
			{#if events.length}
				<section class="act"><h3>{a.act.title}</h3>
					{#each events as { e, i } (e.id)}
						<button class="stop" class:current={journey.index === i} onclick={() => pickStop(i)} aria-current={journey.index === i ? 'step' : undefined}>
							<span class="number" class:passed={i < journey.index}>{#if i < journey.index}<Icon name="check" size={18} />{:else}{i + 1}{/if}</span>
							<span class="stop-copy"><strong>{e.title}</strong><small>{refLabel(book.meta.abbr, e.refs)}</small></span><Icon name="chevron-right" size={17} />
						</button>
					{/each}
				</section>
			{/if}
		{/each}
		{#if stopQuery && !book.events.some((e) => e.title.toLocaleLowerCase().includes(stopQuery.toLocaleLowerCase()))}<p class="empty">{en ? 'No stories found. Try another name.' : 'Chưa tìm thấy câu chuyện. Thử tên khác nhé.'}</p>{/if}
	</div>
{/snippet}

<div class="workspace" data-mode={mode}>
	<header class="bar">
		<div class="identity">
			{#if library.length}<a class="home" href="/" onclick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate('/'); } }} aria-label={t('home')}><Icon name="home" size={21} /></a>{:else}<span class="home"><Icon name="route" size={21} /></span>{/if}
			<div><span class="brand">Bible Journey</span><span class="book-title">{book.meta.shortTitle}</span></div>
		</div>
		<nav class="desktop-tabs" aria-label={t('modes')}>
			<button class:active={mode === 'journey'} aria-pressed={mode === 'journey'} onclick={() => setMode('journey')}><Icon name="route" size={19} />{en ? 'Journey' : 'Hành trình'}</button>
			<button class:active={mode === 'story'} aria-pressed={mode === 'story'} onclick={() => setMode('story')}><Icon name="sparkle" size={19} />{t('modeStory')}</button>
			<button class:active={mode === 'read'} aria-pressed={mode === 'read'} onclick={() => setMode('read')}><Icon name="book-open" size={19} />{en ? 'Read' : 'Đọc'}</button>
		</nav>
		<div class="tools"><IconButton icon="search" label={t('search')} onclick={() => (paletteOpen = true)} /><SettingsMenu /></div>
	</header>

	<main class="journey-world">
		<section class="world" aria-label={t('stageLabel')}>
			{#if mode === 'journey'}
				{#if mounted}<MapView bundle={book} {journey} {basemap} {workerUrl} overview onpick={pickStop} />{/if}
				<div class="map-heading"><span class="eyebrow"><Icon name="map" size={16} />{en ? 'THE JOURNEY MAP' : 'BẢN ĐỒ HÀNH TRÌNH'}</span><h1>{book.meta.title}</h1><p>{en ? 'Choose a place or a story to begin.' : 'Chọn một địa điểm hoặc câu chuyện để bắt đầu.'}</p></div>
				<div class="map-route"><RoutePicker hypotheses={book.meta.hypotheses} {journey} /></div>
			{:else}
				{#if mounted}{#key replay}<Stage bundle={book} {journey} {quality} {basemap} {workerUrl} bind:view={stageView} compact={mobile} chrome={false} pip={false} sceneT={journey.playing ? journey.legT : readingProgress} />{/key}{/if}
				<div class="scene-tools">
					<button class:active={stageView === 'scene'} onclick={() => (stageView = 'scene')} aria-pressed={stageView === 'scene'}><Icon name="sparkle" size={17} />{en ? 'Illustration' : 'Minh họa'}</button>
					<button class:active={stageView === 'map'} onclick={() => (stageView = 'map')} aria-pressed={stageView === 'map'}><Icon name="map" size={17} />{t('map')}</button>
					{#if book.explain[current.id]}<button class:active={stageView === 'detail'} aria-pressed={stageView === 'detail'} onclick={() => (stageView = 'detail')}><Icon name="layers" size={17} />{t('detail')}</button>{/if}
				</div>
				<button class="replay" onclick={replayScene} aria-label={en ? 'Replay illustration' : 'Phát lại minh họa'}><Icon name="play" size={18} /></button>
				{#if mode === 'story'}<div class="scene-caption"><span>{en ? 'STORY' : 'CÂU CHUYỆN'} {journey.index + 1}</span><strong>{current.title}</strong>{#if here}<small><Icon name="pin" size={14} />{here.name}</small>{/if}</div>{/if}
			{/if}
		</section>

		<section class="reading-panel" aria-label={mode === 'journey' ? t('journeyTitle') : t('bibleText')}>
			{#if mode === 'journey'}
				<div class="panel-heading"><span class="eyebrow">{book.events.length} {en ? 'STORIES TO EXPLORE' : 'CÂU CHUYỆN ĐỂ KHÁM PHÁ'}</span><h2>{en ? 'Every stop, a story' : 'Mỗi trạm, một câu chuyện'}</h2><p>{book.meta.intro}</p><button class="continue" onclick={() => pickStop(journey.index)}><Icon name="play" size={16} fill stroke={0} />{journey.index > 0 ? t('continue') : (en ? 'Start the journey' : 'Bắt đầu hành trình')}<Icon name="arrow-right" size={18} /></button></div>
				<div class="stops-scroll">{@render stops()}</div>
			{:else}
				<div class="reading-toolbar"><button class="all-stops" onclick={() => (journeyOpen = true)}><Icon name="list" size={18} /><span>{en ? 'Stops' : 'Các trạm'}</span><small>{journey.index + 1}/{book.events.length}</small></button><TranslationPicker book={bundle.meta.id} text={bookText} onretry={retryText} /></div>
				{#if bookText.loading}<div class="notice" role="status">{t('translationLoading', { t: catalog.info(bookText.loading.id)?.abbr ?? '', d: bookText.loading.done, n: bookText.loading.total })}</div>{:else if bookText.error}<div class="notice" role="status"><span>{t('translationError', {t: catalog.info(bookText.error.id)?.abbr ?? '', f: translation?.abbr ?? ''})}</span><button onclick={retryText}>{t('retry')}</button></div>{/if}
				<Reader bind:this={reader} bundle={book} {journey} text={bookText.text} {marks} {pin} ready={restored} {translation} eventOnly={mode === 'story'} onprogress={(p) => (readingProgress = .3 + p * .7)}>
					{#snippet intro()}
						{#if mode === 'story'}<article class="story-intro"><span class="eyebrow">{acts.find((a) => journey.index >= a.from && journey.index <= a.to)?.act.title}</span><h1>{current.title}</h1><p class="passage">{refLabel(book.meta.abbr, current.refs)}</p><div class="context">{#if here}<button onclick={() => (stageView = 'map')}><Icon name="pin" size={14} />{here.name}</button>{/if}{#each people as person}<span><Icon name="user" size={14} />{person}</span>{/each}</div><div class="summary"><span><Icon name="sparkle" size={17} />{en ? 'The story so far' : 'Câu chuyện hôm nay'}</span><p>{current.summary}</p></div><h2 class="text-label">{en ? 'READ THE SCRIPTURE' : 'CÙNG ĐỌC KINH THÁNH'}</h2></article>{/if}
					{/snippet}
				</Reader>
				<div class="travel"><button class="previous" onclick={() => journey.prev()} disabled={journey.index === 0} aria-label={en ? 'Previous story' : 'Câu chuyện trước'}><Icon name="chevron-left" size={21} /></button><button class="autoplay" onclick={() => journey.toggle()} aria-label={journey.playing ? (en ? 'Pause journey' : 'Dừng hành trình') : (en ? 'Play journey' : 'Phát hành trình')}><Icon name={journey.playing ? 'pause' : 'play'} size={17} /></button><span>{journey.index + 1} / {book.events.length}</span>{#if journey.index < journey.max}<button class="next" onclick={() => journey.next()}>{en ? 'Next stop' : 'Trạm tiếp theo'}<Icon name="arrow-right" size={18} /></button>{:else}<button class="next" onclick={() => setMode('journey')}><Icon name="check" size={18} />{en ? 'Journey complete' : 'Đã đến cuối hành trình'}</button>{/if}</div>
			{/if}
		</section>
	</main>
	<nav class="mobile-tabs" aria-label={t('modes')}>
		<button class:active={mode === 'journey'} aria-pressed={mode === 'journey'} onclick={() => setMode('journey')}><Icon name="route" size={22} />{en ? 'Journey' : 'Hành trình'}</button>
		<button class:active={mode === 'story'} aria-pressed={mode === 'story'} onclick={() => setMode('story')}><Icon name="sparkle" size={22} />{t('modeStory')}</button>
		<button class:active={mode === 'read'} aria-pressed={mode === 'read'} onclick={() => setMode('read')}><Icon name="book-open" size={22} />{en ? 'Read' : 'Đọc'}</button>
	</nav>
</div>
<Sheet bind:open={journeyOpen} side={mobile ? 'bottom' : 'left'} label={t('journeyTitle')} width={400}>
	{#snippet children({ close })}<div class="sheet-stops"><header><h2>{t('journeyTitle')}</h2><IconButton icon="x" label={t('close')} onclick={close} /></header>{@render stops()}</div>{/snippet}
</Sheet>
<CommandPalette bind:open={paletteOpen} index={searchIndex} onselect={onSearch} />

<style>
	.workspace { height:100dvh; display:flex; flex-direction:column; overflow:hidden; background:var(--bg); }
	.bar { height:76px; flex:none; display:flex; align-items:center; justify-content:space-between; gap:16px; padding:0 24px; background:var(--surface); border-bottom:1px solid var(--border); z-index:10; }
	.identity,.tools { display:flex; align-items:center; gap:12px; }
	.identity > div { display:flex; flex-direction:column; }
	.home { width:44px; height:44px; display:grid; place-items:center; border-radius:16px; background:var(--accent-soft); color:var(--accent-text); text-decoration:none; }
	.brand { font:800 20px/1.1 var(--f-display); letter-spacing:-.5px; }
	.book-title { font-size:12px; color:var(--text-2); margin-top:4px; }
	.desktop-tabs { display:flex; gap:5px; padding:5px; border-radius:18px; background:var(--surface-2); }
	.desktop-tabs button,.mobile-tabs button { display:flex; align-items:center; justify-content:center; gap:8px; border:0; background:transparent; color:var(--text-2); font:700 14px var(--font-ui); min-height:44px; padding:0 20px; border-radius:13px; cursor:pointer; }
	.desktop-tabs button.active,.mobile-tabs button.active { color:var(--accent-text); background:var(--surface); box-shadow:0 2px 8px #1d174714; }
	.journey-world { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(370px,420px); flex:1; min-height:0; padding:16px; gap:16px; }
	.world { position:relative; overflow:hidden; border-radius:28px; background:var(--paper); min-width:0; box-shadow:inset 0 0 0 1px var(--border); }
	.world > :global(.stage) { position:absolute; inset:0; }
	.reading-panel { min-height:0; display:flex; flex-direction:column; overflow:hidden; border:1px solid var(--border); border-radius:26px; background:var(--surface); box-shadow:0 8px 30px #1d174708; }
	[data-mode='read'] .journey-world { grid-template-columns:minmax(260px,.7fr) minmax(420px,1fr); }
	.map-heading { position:absolute; top:20px; left:20px; max-width:calc(100% - 40px); padding:20px 24px; border:1px solid var(--border); border-radius:20px; background:color-mix(in srgb,var(--surface) 95%,transparent); box-shadow:0 6px 22px #1d174712; pointer-events:none; }
	h1,h2,h3,p { margin:0; }
	.map-heading h1 { font:800 clamp(24px,3vw,38px)/1.2 var(--f-display); margin-top:8px; }
	.map-heading p { font-size:13px; color:var(--text-2); margin-top:4px; }
	.eyebrow { display:flex; align-items:center; gap:6px; color:var(--accent-text); font:800 11px/1.4 var(--font-ui); letter-spacing:.08em; }
	.map-route { position:absolute; bottom:42px; right:16px; z-index:4; }
	.panel-heading { padding:24px; border-bottom:1px solid var(--border); }
	.panel-heading h2 { font:800 27px/1.15 var(--f-display); margin:8px 0; }
	.panel-heading p { color:var(--text-2); font-size:14px; line-height:1.6; }
	.continue { width:100%; display:flex; align-items:center; justify-content:center; gap:10px; margin-top:18px; min-height:48px; border:2px solid #bc870b; border-radius:16px; background:linear-gradient(#ffe978,#ffcc35); color:#3c2b10; box-shadow:0 3px 0 #bc870b; font:800 15px var(--font-ui); cursor:pointer; }
	.stops-scroll { overflow-y:auto; flex:1; min-height:0; }
	.stop-list { padding:16px; }
	.stop-search { display:flex; align-items:center; gap:8px; padding:0 12px; height:44px; background:var(--surface-2); border:1px solid var(--border); border-radius:14px; color:var(--text-2); }
	.stop-search input { min-width:0; width:100%; border:0; background:transparent; color:var(--text); font:inherit; outline:none; }
	.stop-search:focus-within { outline:2px solid var(--accent); }
	.act h3 { font:800 12px var(--font-ui); text-transform:uppercase; color:var(--text-2); letter-spacing:.04em; margin:24px 8px 10px; }
	.stop { width:100%; position:relative; display:flex; align-items:center; gap:12px; text-align:left; border:1px solid transparent; background:transparent; color:var(--text); padding:12px 10px; border-radius:16px; cursor:pointer; }
	.stop + .stop:before { content:''; position:absolute; width:2px; height:12px; top:-7px; left:29px; background:var(--border); }
	.stop:hover { background:var(--surface-2); }
	.stop.current { background:var(--accent-soft); border-color:color-mix(in srgb,var(--accent) 25%,transparent); }
	.number { display:grid; place-items:center; flex:none; width:38px; height:38px; background:linear-gradient(#fff,var(--accent-soft)); border:2px solid var(--accent); border-radius:50%; font:800 15px var(--font-ui); color:var(--accent-text); box-shadow:0 3px 0 color-mix(in srgb,var(--accent) 40%,var(--outline)); }
	.number.passed { background:#def5d9; color:#388237; border-color:#73b76c; }
	.stop-copy { flex:1; display:flex; flex-direction:column; min-width:0; gap:4px; }
	.stop-copy strong { font-size:14px; line-height:1.3; }
	.stop-copy small { font-size:11px; color:var(--text-2); }
	.scene-tools { position:absolute; z-index:7; top:16px; left:16px; display:flex; gap:5px; padding:5px; background:var(--surface); border:1px solid var(--border); border-radius:16px; box-shadow:0 3px 15px #1d174714; }
	.scene-tools button { display:flex; align-items:center; gap:6px; padding:9px 12px; min-height:40px; border:0; border-radius:11px; background:transparent; color:var(--text-2); font:700 12px var(--font-ui); cursor:pointer; }
	.scene-tools button.active { background:var(--accent-soft); color:var(--accent-text); }
	.replay { position:absolute; right:16px; bottom:20px; z-index:7; display:grid; place-items:center; width:44px; height:44px; border:1px solid var(--border); border-radius:50%; background:var(--surface); color:var(--accent-text); cursor:pointer; }
	.scene-caption { position:absolute; left:24px; bottom:24px; pointer-events:none; display:flex; flex-direction:column; gap:5px; background:color-mix(in srgb,var(--surface) 92%,transparent); border:1px solid var(--border); border-radius:18px; padding:14px 20px; max-width:calc(100% - 95px); }
	.scene-caption span { font:800 10px var(--font-ui); color:var(--accent-text); letter-spacing:.1em; }
	.scene-caption strong { font:800 25px/1.15 var(--f-display); }
	.scene-caption small { display:flex; align-items:center; gap:4px; color:var(--text-2); font-size:12px; }
	.reading-toolbar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:12px 16px; border-bottom:1px solid var(--border); }
	.all-stops { display:flex; align-items:center; gap:6px; min-height:38px; border:0; color:var(--text-2); background:transparent; font:700 12px var(--font-ui); cursor:pointer; }
	.all-stops small { background:var(--accent-soft); border-radius:8px; padding:3px 5px; color:var(--accent-text); }
	.reading-panel :global(.reader) { flex:1; min-height:0; padding:0 24px 32px; }
	.story-intro { padding-top:24px; }
	.story-intro h1 { font:800 32px/1.15 var(--f-display); margin-top:8px; text-wrap:balance; }
	.passage { color:var(--text-2); font-size:13px; margin-top:8px; }
	.context { display:flex; flex-wrap:wrap; gap:6px; margin:14px 0 20px; }
	.context span,.context button { display:flex; align-items:center; gap:4px; padding:6px 8px; border:1px solid var(--border); border-radius:9px; font:600 11px var(--font-ui); color:var(--text-2); background:var(--surface-2); }
	.context button { cursor:pointer; }
	.summary { background:var(--accent-soft); border:1px solid color-mix(in srgb,var(--accent) 15%,transparent); border-radius:18px; padding:16px; }
	.summary > span { display:flex; align-items:center; gap:6px; font:800 12px var(--font-ui); color:var(--accent-text); }
	.summary p { font:500 15px/1.7 var(--font-ui); margin-top:8px; color:var(--text); }
	.text-label { font:800 11px var(--font-ui); letter-spacing:.08em; color:var(--text-2); margin:24px 0 -8px; }
	.travel { flex:none; display:flex; align-items:center; gap:8px; padding:12px 16px; border-top:1px solid var(--border); background:var(--surface); }
	.travel button { display:flex; align-items:center; justify-content:center; min-height:44px; border:1px solid var(--border); border-radius:13px; background:var(--surface-2); color:var(--text); cursor:pointer; }
	.travel button:disabled { opacity:.35; cursor:default; }
	.previous,.autoplay { width:40px; }
	.travel > span { font:700 12px var(--font-ui); color:var(--text-2); flex:1; }
	.travel .next { gap:8px; padding:0 14px; background:var(--accent); color:var(--on-accent); border-color:transparent; font:800 13px var(--font-ui); }
	.notice { padding:8px 16px; font-size:12px; display:flex; align-items:center; gap:8px; background:var(--fire-soft); }
	.notice button { min-height:36px; border:0; border-radius:8px; padding:6px; color:var(--text); background:var(--surface); }
	.mobile-tabs { display:none; }
	.sheet-stops { height:100%; overflow-y:auto; }
	.sheet-stops > header { display:flex; align-items:center; justify-content:space-between; padding:16px 20px 0; }
	.sheet-stops h2 { font:800 25px var(--f-display); }
	.empty { padding:24px 8px; color:var(--text-2); }
	@media (max-width:1000px) { .journey-world { grid-template-columns:minmax(0,1fr) 360px; padding:10px; gap:10px; } .bar { padding:0 16px; } .desktop-tabs button { padding:0 12px; } }
	@media (max-width:767px) {
		.bar { height:60px; padding:0 12px; gap:6px; }
		.brand { font-size:18px; } .home { width:38px; height:38px; border-radius:12px; } .identity { gap:8px; } .tools { gap:0; } .desktop-tabs { display:none; }
		.journey-world,[data-mode='read'] .journey-world { display:flex; flex-direction:column; gap:0; padding:0; }
		.world { flex:none; height:31svh; min-height:190px; border-radius:0; }
		[data-mode='journey'] .world { height:34svh; min-height:210px; }
		[data-mode='read'] .world { height:135px; min-height:135px; }
		.reading-panel { flex:1; border:0; border-radius:24px 24px 0 0; margin-top:-16px; z-index:8; position:relative; box-shadow:0 -4px 16px #1d17470a; }
		.panel-heading { padding:18px 20px 14px; } .panel-heading h2 { font-size:24px; } .panel-heading p { display:none; } .continue { margin-top:12px; min-height:44px; }
		.map-heading { top:12px; left:12px; padding:12px 16px; } .map-heading h1 { font-size:23px; margin-top:4px; } .map-heading p { display:none; } .map-heading .eyebrow { font-size:9px; }
		.map-route { bottom:30px; right:10px; } .scene-tools { top:10px; left:10px; padding:3px; border-radius:13px; } .scene-tools button { min-height:36px; padding:7px 9px; font-size:11px; } .scene-caption { display:none; } .replay { bottom:28px; right:12px; width:36px; height:36px; }
		.reading-toolbar { padding:8px 14px; } .reading-panel :global(.reader) { padding-inline:20px; } .story-intro { padding-top:20px; } .story-intro h1 { font-size:29px; } .summary p { font-size:14px; }
		.travel { padding:8px 14px; } .travel button { min-height:40px; } .mobile-tabs { display:flex; flex:none; justify-content:space-around; background:var(--surface); padding:6px 10px calc(6px + env(safe-area-inset-bottom)); border-top:1px solid var(--border); z-index:10; } .mobile-tabs button { flex:1; flex-direction:column; gap:3px; font-size:11px; padding:6px; min-height:48px; } .mobile-tabs button.active { background:var(--accent-soft); box-shadow:none; }
	}
	@media (max-height:520px) and (orientation:landscape) { .bar { height:48px; } .journey-world,[data-mode='read'] .journey-world { display:grid; grid-template-columns:1fr 1fr; } .world,[data-mode='read'] .world,[data-mode='journey'] .world { height:100%; min-height:0; } .reading-panel { margin:0; border-radius:0; } .mobile-tabs { position:absolute; bottom:8px; left:8px; padding:4px; border-radius:14px; width:calc(50% - 16px); } .mobile-tabs button { flex-direction:row; min-height:36px; } .panel-heading { padding:12px; } .scene-tools button { padding:4px 8px; } }
</style>
