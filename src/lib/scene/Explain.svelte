<script lang="ts">
	import { Pen, PRIMS } from './prims.ts';
	import { VIEW, hash } from './motion.ts';
	import type { Explain, ImageInfo, Label, Scene, SceneItem } from '#lib/content/schema.ts';
	import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Bản giải thích chi tiết, nhiều bước. Mỗi bước là một trong ba kiểu:
	 *  - ảnh thật (Wikimedia Commons) có nhãn chỉ vào từng chỗ, chuyển động chậm kiểu phim tài liệu;
	 *  - thẻ thông tin (infographic) khi không có ảnh phù hợp;
	 *  - tranh phác (dự phòng, dùng lại thư viện hình của Sketch).
	 * Trình bày như một trang hình trong sách: tấm hình dán trên giấy, có khung kẻ mảnh, lời chú thích
	 * và ghi nguồn bên dưới, số bước ở chân trang. Theo giao diện sáng/tối của cả cuốn sách.
	 */
	let {
		explain,
		images,
		base,
		id,
		step = $bindable(0),
		boilFps = 8,
		dpr = 2,
		shadows = true
	}: {
		explain: Explain;
		images: Record<string, ImageInfo>;
		base?: Scene;
		id: string;
		step?: number;
		boilFps?: number;
		/** Mức đồ họa cho khung 3D. */
		dpr?: number;
		shadows?: boolean;
	} = $props();


	const uid = $props.id();
	const total = $derived(explain.steps.length);
	const cur = $derived(explain.steps[Math.min(Math.max(step, 0), total - 1)]);
	const info = $derived(cur.photo ? images[cur.photo.id] : undefined);
	/** Khung 3D không chạy được (không có WebGL, mất ngữ cảnh): quay về thẻ thông tin hoặc ảnh. */
	let fail3d = $state(false);
	const useModel = $derived(!!cur.model && !fail3d);

	/** Đặt ảnh phủ kín khung 400 × 300, tâm khung nhìn nằm ở (x, y) của ảnh và không lòi ra ngoài mép ảnh. */
	const place = $derived.by(() => {
		if (!info || !cur.photo) return null;
		const scale = Math.max(VIEW.w / info.w, VIEW.h / info.h) * cur.photo.zoom;
		const w = info.w * scale;
		const h = info.h * scale;
		const x = Math.min(0, Math.max(VIEW.w - w, VIEW.w / 2 - cur.photo.x * w));
		const y = Math.min(0, Math.max(VIEW.h - h, VIEW.h / 2 - cur.photo.y * h));
		return { x, y, w, h };
	});

	// ---- Dự phòng: bước vẽ phác ----
	const items = $derived<SceneItem[]>(!cur.photo && !cur.card ? (cur.base && base ? [...base.items, ...cur.items] : cur.items) : []);
	const shapes = $derived(items.map((it, i) => PRIMS[it.k](new Pen(hash(`${id}:${step}`) + i * 977), it.p)));
	let boil = $state(0);
	$effect(() => {
		if (!boilFps || useModel || !items.length || typeof document === 'undefined') return;
		const h = setInterval(() => !document.hidden && (boil = (boil + 1) % 3), 1000 / boilFps);
		return () => clearInterval(h);
	});

	// ---- Nhãn ----
	const CHAR_W = 5.1;
	const pill = (l: Label) => {
		const lines = l.text.split('\n');
		const w = Math.max(...lines.map((t) => t.length)) * CHAR_W + 12;
		const h = lines.length * 11.5 + 6;
		const x = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - w : l.x - w / 2;
		return { lines, w, h, x, y: l.y - h / 2 - 1 };
	};

	function go(d: number) {
		step = Math.min(Math.max(step + d, 0), total - 1);
	}
	/** Trong dòng số bước: ← → lật bước, Home/End về đầu/cuối. */
	function keys(e: KeyboardEvent) {
		const to = e.key === 'ArrowRight' ? step + 1 : e.key === 'ArrowLeft' ? step - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : -1;
		if (to < 0 || to > total - 1 || to === step) return;
		e.preventDefault();
		e.stopPropagation();
		step = to;
		const nav = e.currentTarget as HTMLElement;
		requestAnimationFrame(() => nav.querySelector<HTMLElement>('[aria-current="step"]')?.focus());
	}
</script>

<section class="explain" aria-roledescription={t('slideshow')} aria-label={t('explainLabel')}>
	<figure class="frame">
		<div class="plate" class:text={!useModel && !info && !!cur.card}>
			{#if useModel && cur.model}
				{#await import('#lib/scene3d/Model3D.svelte') then { default: Model3D }}
					<Model3D
						model={cur.model.id}
						view={cur.model.view}
						hide={cur.model.hide}
						explode={cur.model.explode}
						tags={cur.model.tags}
						{dpr}
						{shadows}
						label={cur.caption}
						onfail={() => (fail3d = true)}
					/>
				{/await}
			{:else if cur.card && !info}
				<!-- Thẻ thông tin: một trang in, chữ thật (đọc được trên điện thoại, trình đọc màn hình đọc được từng ý). -->
				{#key `${id}:${step}`}
					<div class="card">
						{#if cur.card.kicker}<p class="kicker">{cur.card.kicker}</p>{/if}
						<h3 class="title">{cur.card.title}</h3>
						<ul class="points">
							{#each cur.card.points as p, i (i)}
								<li style:--d="{0.12 + i * 0.1}s"><b>{p.k}</b><span>{p.t}</span></li>
							{/each}
						</ul>
					</div>
				{/key}
			{:else}
			{#key `${id}:${step}`}
				<svg class="view" viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label={info?.alt ?? cur.caption}>
					<defs>
						<clipPath id="{uid}-clip"><rect width={VIEW.w} height={VIEW.h} /></clipPath>
					</defs>
					<g clip-path="url(#{uid}-clip)">
						{#if info && place}
							<g class="kb" style:--kb-x="{(cur.photo?.x ?? 0.5) * 100}%" style:--kb-y="{(cur.photo?.y ?? 0.5) * 100}%">
								<image href="/img/{info.file}" x={place.x} y={place.y} width={place.w} height={place.h} preserveAspectRatio="none" />
							</g>
						{:else}
							<!-- Bước vẽ phác (dự phòng) trên giấy -->
							<rect class="sheet" width={VIEW.w} height={VIEW.h} />
							<g transform={boilFps ? `translate(${[0, 0.35, -0.35][boil]} ${[0, -0.25, 0.25][boil]})` : undefined}>
								{#each items as it, i (i)}
									{@const sh = shapes[i]}
									<g transform="translate({it.x} {it.y}) scale({it.flip ? -it.s : it.s} {it.s})">
										<g style:--sw={1.5 / it.s}>
											{#each sh.wash as w, k (k)}<path d={w.d} fill={w.c} fill-opacity={w.o ?? 0.6} />{/each}
											{#each sh.lines as d, k (k)}<path {d} class="ink" stroke-width={1.5 / it.s} />{/each}
										</g>
									</g>
								{/each}
							</g>
						{/if}

						{#each cur.labels as l, k (k)}
							{@const pl = pill(l)}
							<g class="label" style:--d="{0.5 + k * 0.14}s">
								{#if l.to}
									<line x1={l.x} y1={l.y} x2={l.to[0]} y2={l.to[1]} class="leader-case" />
									<line x1={l.x} y1={l.y} x2={l.to[0]} y2={l.to[1]} class="leader" />
									<circle cx={l.to[0]} cy={l.to[1]} r="2.6" class="dot-out" />
									<circle cx={l.to[0]} cy={l.to[1]} r="1.4" class="dot-in" />
								{/if}
								<rect x={pl.x} y={pl.y} width={pl.w} height={pl.h} rx="1" class="pill" />
								<text x={pl.x + pl.w / 2} y={pl.y + 10.2} text-anchor="middle">
									{#each pl.lines as line, li (li)}<tspan x={pl.x + pl.w / 2} dy={li === 0 ? 0 : 11.5}>{line}</tspan>{/each}
								</text>
							</g>
						{/each}
					</g>
				</svg>
			{/key}
			{/if}
		</div>
	</figure>

	<div class="cap" aria-live="polite">
		<p class="step">{t('stepOf', { i: step + 1, n: total })}</p>
		<p class="caption">{cur.caption}</p>
		{#if useModel && cur.model}
			<p class="credit">
				{cur.model.ref ? t('modelCreditRef', { r: cur.model.ref }) : t('modelCredit')}
			</p>
		{:else if info}
			<p class="credit">
				{t('photo')}: {info.author} · {#if info.licenseUrl}<a href={info.licenseUrl} target="_blank" rel="noopener noreferrer">{info.license}</a>{:else}{info.license}{/if}
				· <a href={info.source} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>
			</p>
		{/if}
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div class="nav" role="group" aria-label={t('stepNav')} onkeydown={keys}>
		<button class="turn" onclick={() => go(-1)} disabled={step === 0} aria-label={t('prevStep')}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
		</button>
		<div class="steps">
			{#each explain.steps as _, i (i)}
				<button class="n" class:on={i === step} class:seen={i < step} onclick={() => (step = i)} aria-label={t('stepN', { n: i + 1 })} aria-current={i === step ? 'step' : undefined}><span aria-hidden="true">{i + 1}</span></button>
			{/each}
		</div>
		<button class="turn" onclick={() => go(1)} disabled={step === total - 1} aria-label={t('nextStep')}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
		</button>
	</div>
</section>

<style>
	.explain {
		/* Bề rộng cột: vừa khung 4:3 trong phần còn lại sau khi chừa chỗ cho chú thích và dòng số bước. */
		--pad: clamp(0.875rem, 2.2cqw, 1.5rem);
		--col: min(100cqw - 2 * var(--pad), max(17.5rem, (100cqh - 12.75rem) * 1.3333));
		position: absolute;
		inset: 0;
		container-type: size;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.875rem;
		margin: 0;
		padding: var(--pad) var(--pad) 0.5rem;
		overflow-y: auto;
		background: var(--surface);
		color: var(--text);
		animation: rise 0.3s var(--ease, ease-out);
	}
	/* Tấm hình dán vào trang: lề giấy, khung kẻ mảnh, bóng rất nhẹ. */
	.frame {
		flex: none;
		width: var(--col);
		margin: 0;
		padding: 6px;
		border: 1px solid var(--border-strong);
		border-radius: 2px;
		background: var(--paper-edge, var(--surface));
		box-shadow: var(--shadow);
	}
	.plate {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		outline: 1px solid var(--border-strong);
		outline-offset: -1px;
		background: var(--paper);
	}
	.view {
		display: block;
		width: 100%;
		height: 100%;
		animation: fadein 0.4s var(--ease, ease-out);
	}
	.kb {
		transform-box: view-box;
		transform-origin: var(--kb-x, 50%) var(--kb-y, 50%);
		animation: kenburns 16s ease-out forwards;
	}
	@keyframes kenburns {
		from { transform: scale(1); }
		to { transform: scale(1.07); }
	}
	@keyframes fadein { from { opacity: 0; } }
	@keyframes rise { from { opacity: 0; } }

	.sheet { fill: var(--paper); }
	.ink { fill: none; stroke: var(--sketch-ink); stroke-linecap: round; stroke-linejoin: round; }

	/* ---- Nhãn chỉ vào hình: mảnh giấy nhỏ, chữ của sách, đường dẫn mảnh, chấm son ---- */
	.label {
		opacity: 0;
		animation: pop 0.35s var(--ease, ease-out) forwards;
		animation-delay: var(--d);
	}
	.label .pill { fill: var(--surface); stroke: var(--text); stroke-width: 0.4; }
	.label text { font: 600 8.8px/1 var(--font-serif); fill: var(--text); letter-spacing: 0.01em; }
	.label .leader-case { stroke: var(--text); stroke-width: 1.7; stroke-opacity: 0.55; stroke-linecap: round; }
	.label .leader { stroke: var(--surface); stroke-width: 0.8; stroke-linecap: round; }
	.label .dot-out { fill: var(--surface); stroke: var(--text); stroke-width: 0.4; }
	.label .dot-in { fill: var(--rubric); }
	@keyframes pop { from { opacity: 0; transform: translateY(2px); } to { opacity: 1; transform: none; } }

	/* ---- Thẻ thông tin: trang in có khung kẻ, số son, chữ của sách ---- */
	.plate.text {
		aspect-ratio: auto;
		min-height: calc((var(--col) - 14px) * 0.75);
		container-type: inline-size;
		display: grid;
	}
	.card {
		display: flex;
		flex-direction: column;
		padding: clamp(1.125rem, 6cqw, 2.75rem) clamp(1.125rem, 7cqw, 3.25rem);
		box-shadow: inset 0 0 0 clamp(6px, 1.6cqw, 11px) var(--paper), inset 0 0 0 calc(clamp(6px, 1.6cqw, 11px) + 1px) var(--border-strong);
		animation: fadein 0.4s var(--ease, ease-out);
	}
	.kicker {
		margin: 0 0 0.375rem;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.title {
		margin: 0;
		padding-bottom: clamp(0.625rem, 2.4cqw, 1rem);
		border-bottom: 1px solid var(--border-strong);
		font: 600 clamp(1.3125rem, 4.7cqw, 1.9375rem) / 1.2 var(--font-serif);
		letter-spacing: -0.005em;
		color: var(--text);
		text-wrap: balance;
	}
	.points {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: space-evenly;
		gap: clamp(0.5rem, 2cqw, 0.875rem);
		margin: clamp(0.75rem, 2.6cqw, 1.125rem) 0 0;
		padding: 0;
		list-style: none;
	}
	.points li {
		display: grid;
		grid-template-columns: clamp(2.25rem, 12cqw, 5rem) minmax(0, 1fr);
		align-items: center;
		opacity: 0;
		animation: pop 0.4s var(--ease, ease-out) forwards;
		animation-delay: var(--d);
	}
	.points b {
		font: 600 clamp(1.625rem, 5.6cqw, 2.375rem) / 1.1 var(--font-serif);
		font-variant-numeric: lining-nums;
		color: var(--rubric);
	}
	.points span {
		font: 400 clamp(0.9375rem, 2.55cqw, 1.125rem) / 1.4 var(--font-serif);
		color: var(--text);
		text-wrap: pretty;
	}

	/* ---- Lời chú thích và ghi nguồn, thẳng mép với tấm hình ---- */
	.cap {
		flex: none;
		width: var(--col);
	}
	.step {
		margin: 0;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.caption {
		margin: 0.25rem 0 0;
		max-width: 44rem;
		font: 400 1.0625rem/1.5 var(--font-serif);
		color: var(--text);
		text-wrap: pretty;
	}
	.credit {
		margin: 0.375rem 0 0;
		max-width: 44rem;
		font: italic 400 0.8125rem/1.4 var(--font-serif);
		color: var(--text-3);
	}
	.credit a {
		color: var(--text-2);
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 2px;
	}
	.credit a:hover {
		color: var(--text);
		text-decoration-color: var(--text);
	}

	/* ---- Dòng số bước ở chân trang ---- */
	.nav {
		display: flex;
		flex: none;
		align-items: center;
		gap: 0.5rem;
		width: var(--col);
		margin-top: auto;
		padding-top: 0.375rem;
		border-top: 1px solid var(--border);
	}
	.turn {
		display: grid;
		place-items: center;
		flex: none;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--text);
		cursor: pointer;
	}
	.turn svg {
		width: 36px;
		height: 36px;
		padding: 9px;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition:
			border-color 0.15s var(--ease),
			background-color 0.15s var(--ease);
	}
	.turn:hover:not(:disabled) svg {
		border-color: var(--text);
	}
	.turn:active:not(:disabled) svg {
		background: var(--surface-2);
	}
	.turn:disabled {
		color: var(--text-3);
		opacity: 0.45;
		cursor: default;
	}
	.steps {
		display: flex;
		flex: 1;
		justify-content: center;
		min-width: 0;
	}
	.n {
		position: relative;
		display: grid;
		place-items: center;
		flex: 0 1 40px;
		min-width: 28px;
		height: 44px;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--text-3);
		font: 500 0.9375rem/1 var(--font-serif);
		font-variant-numeric: lining-nums;
		cursor: pointer;
		transition: color 0.15s var(--ease);
	}
	/* Gạch chân: mực cho bước đang xem, nét mảnh khi rê chuột. */
	.n::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 8px;
		width: 16px;
		height: 2px;
		margin-left: -8px;
		background: transparent;
		transition: background-color 0.15s var(--ease);
	}
	.n.seen {
		color: var(--text-2);
	}
	.n:hover {
		color: var(--text);
	}
	.n:hover::after {
		background: var(--border-strong);
	}
	.n.on {
		color: var(--text);
		font-weight: 700;
	}
	.n.on::after {
		background: var(--rubric);
	}
	.explain :focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
	.n:focus-visible {
		outline-offset: -6px;
	}

	@media (prefers-reduced-motion: reduce) {
		.explain, .view, .kb, .label, .card, .points li { animation: none !important; }
		.label, .points li { opacity: 1; }
	}
</style>
