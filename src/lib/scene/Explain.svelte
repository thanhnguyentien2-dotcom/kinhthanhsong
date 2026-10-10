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
	 * Giao diện tối, như phòng trưng bày, tách hẳn với tranh phác trên giấy.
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

	/** Chữ SVG không tự xuống dòng: ngắt theo số ký tự vừa với bề ngang thẻ (tối đa 3 dòng). */
	function wrap(text: string, max = 54): string[] {
		const lines: string[] = [];
		let line = '';
		for (const w of text.split(' ')) {
			if (line && (line + ' ' + w).length > max) {
				lines.push(line);
				line = w;
			} else line = line ? `${line} ${w}` : w;
		}
		if (line) lines.push(line);
		return lines.length > 3 ? [...lines.slice(0, 2), lines.slice(2).join(' ')] : lines;
	}

	function go(d: number) {
		step = Math.min(Math.max(step + d, 0), total - 1);
	}
</script>

<section class="explain" aria-roledescription={t('slideshow')} aria-label={t('explainLabel')}>
	<div class="stage">
		<div class="frame">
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
			{:else}
			{#key `${id}:${step}`}
				<svg class="view" viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label={info?.alt ?? cur.caption}>
					<defs>
						<clipPath id="{uid}-clip"><rect width={VIEW.w} height={VIEW.h} rx="3" /></clipPath>
						<radialGradient id="{uid}-vig" cx="50%" cy="48%" r="75%">
							<stop offset="0.55" stop-color="#000" stop-opacity="0" />
							<stop offset="1" stop-color="#0b0906" stop-opacity="0.62" />
						</radialGradient>
						<linearGradient id="{uid}-base" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0.72" stop-color="#0b0906" stop-opacity="0" />
							<stop offset="1" stop-color="#0b0906" stop-opacity="0.55" />
						</linearGradient>

					</defs>
					<g clip-path="url(#{uid}-clip)">
						{#if info && place}
							<g class="kb" style:--kb-x="{(cur.photo?.x ?? 0.5) * 100}%" style:--kb-y="{(cur.photo?.y ?? 0.5) * 100}%">
								<image href="/img/{info.file}" x={place.x} y={place.y} width={place.w} height={place.h} preserveAspectRatio="none" />
							</g>
							<rect width={VIEW.w} height={VIEW.h} fill="url(#{uid}-vig)" />
							<rect width={VIEW.w} height={VIEW.h} fill="url(#{uid}-base)" />
						{:else if cur.card}
							<rect width={VIEW.w} height={VIEW.h} fill="#1b1712" />
							<rect x="0" y="0" width="4" height={VIEW.h} fill="#c9a24a" />
						{:else}
							<!-- Bước vẽ phác (dự phòng) trên giấy sáng -->
							<rect width={VIEW.w} height={VIEW.h} fill="#f3ecdc" />
							<g transform={boilFps ? `translate(${[0, 0.35, -0.35][boil]} ${[0, -0.25, 0.25][boil]})` : undefined}>
								{#each items as it, i (i)}
									{@const sh = shapes[i]}
									<g transform="translate({it.x} {it.y}) scale({it.flip ? -it.s : it.s} {it.s})">
										<g style:--sw={1.5 / it.s}>
											{#each sh.wash as w, k (k)}<path d={w.d} fill={w.c} fill-opacity={w.o ?? 0.6} />{/each}
											{#each sh.lines as d, k (k)}<path {d} fill="none" stroke="#3d2b1c" stroke-width={1.5 / it.s} stroke-linecap="round" stroke-linejoin="round" />{/each}
										</g>
									</g>
								{/each}
							</g>
						{/if}

						{#if cur.card && !info}
							<g class="card">
								{#if cur.card.kicker}<text x="26" y="42" class="kicker">{cur.card.kicker.toUpperCase()}</text>{/if}
								<text x="26" y="72" class="title">{cur.card.title}</text>
								{#each cur.card.points as p, i (i)}
									{@const y = 112 + i * (cur.card.points.length > 3 ? 36 : 44)}
									{@const lines = wrap(p.t)}
									<g class="point" style:--d="{0.15 + i * 0.12}s">
										<text x="26" y={y} class="num">{p.k}</text>
										<text x="78" y={y - 2 - (lines.length - 1) * 5.5} class="ptext">
											{#each lines as line, li (li)}<tspan x="78" dy={li === 0 ? 0 : 11.5}>{line}</tspan>{/each}
										</text>
									</g>
								{/each}
							</g>
						{/if}

						{#each cur.card && !info ? [] : cur.labels as l, k (k)}
							{@const pl = pill(l)}
							<g class="label" class:ondark={!!(info || cur.card)} style:--d="{0.5 + k * 0.14}s">
								{#if l.to}
									<line x1={l.x} y1={l.y} x2={l.to[0]} y2={l.to[1]} class="leader" />
									<circle cx={l.to[0]} cy={l.to[1]} r="2.6" class="dot-out" />
									<circle cx={l.to[0]} cy={l.to[1]} r="1.3" class="dot-in" />
								{/if}
								<rect x={pl.x} y={pl.y} width={pl.w} height={pl.h} rx="4" class="pill" />
								<text x={pl.x + pl.w / 2} y={pl.y + 10} text-anchor="middle">
									{#each pl.lines as line, li (li)}<tspan x={pl.x + pl.w / 2} dy={li === 0 ? 0 : 11.5}>{line}</tspan>{/each}
								</text>
							</g>
						{/each}
					</g>
				</svg>
			{/key}
			{/if}
		</div>
	</div>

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

	<div class="nav" role="group" aria-label={t('stepNav')}>
		<button onclick={() => go(-1)} disabled={step === 0} aria-label={t('prevStep')}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
		</button>
		<div class="dots">
			{#each explain.steps as _, i (i)}
				<button class="dot" class:on={i === step} onclick={() => (step = i)} aria-label={t('stepN', { n: i + 1 })} aria-current={i === step ? 'step' : undefined}></button>
			{/each}
		</div>
		<button onclick={() => go(1)} disabled={step === total - 1} aria-label={t('nextStep')}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
		</button>
	</div>
</section>

<style>
	.explain {
		--bg: #12100d;
		--ink: #efe6d2;
		--ink-soft: #b9ad94;
		--gold: #d3ad55;
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		margin: 0;
		padding: 0.875rem 1.25rem 0.75rem;
		background:
			radial-gradient(120% 90% at 50% 0%, #2a241b 0%, var(--bg) 62%),
			var(--bg);
		color: var(--ink);
		animation: rise 0.45s ease-out;
	}
	.stage {
		flex: 1;
		min-height: 0;
		container-type: size;
		display: grid;
		place-items: center;
	}
	/* Khung 4:3 nằm gọn trong vùng còn lại, như một bức tranh treo tường. */
	.frame {
		position: relative;
		width: min(100cqw, 133.333cqh);
		aspect-ratio: 4 / 3;
		border-radius: 4px;
		overflow: hidden;
		background: #0b0906;
		box-shadow:
			0 0 0 1px rgb(255 255 255 / 0.08),
			0 18px 40px -12px rgb(0 0 0 / 0.75);
	}
	.view {
		display: block;
		width: 100%;
		height: 100%;
		animation: fadein 0.5s ease-out;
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

	/* ---- Nhãn kiểu phim tài liệu ---- */
	.label {
		opacity: 0;
		animation: pop 0.4s ease-out forwards;
		animation-delay: var(--d);
	}
	.label .pill { fill: rgb(18 14 9 / 0.78); stroke: rgb(255 255 255 / 0.22); stroke-width: 0.5; }
	.label text { font: 600 8.6px/1 var(--ui); fill: #fff6df; letter-spacing: 0.01em; }
	.label .leader { stroke: rgb(255 246 223 / 0.85); stroke-width: 0.8; }
	.label .dot-out { fill: rgb(255 246 223 / 0.28); }
	.label .dot-in { fill: #ffd37a; }
	@keyframes pop { from { opacity: 0; transform: translateY(2px); } to { opacity: 1; transform: none; } }

	/* ---- Thẻ infographic ---- */
	.card .kicker { font: 700 7.5px/1 var(--ui); letter-spacing: 0.14em; fill: var(--gold); }
	.card .title { font: 600 19px/1.15 var(--serif); fill: var(--ink); }
	.card .num { font: 700 24px/1 var(--serif); fill: var(--gold); }
	.card .ptext { font: 500 9.6px/1.3 var(--ui); fill: var(--ink); }
	.card .point { opacity: 0; animation: pop 0.45s ease-out forwards; animation-delay: var(--d); }

	/* ---- Lời giải thích, ghi công, điều khiển ---- */
	.cap { flex-shrink: 0; }
	.step { margin: 0; font: 700 0.6875rem/1 var(--ui); letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); }
	.caption { margin: 0.3125rem 0 0; max-width: 46rem; font: 400 1.0625rem/1.5 var(--serif); color: var(--ink); }
	.credit { margin: 0.375rem 0 0; font: 400 0.6875rem/1.35 var(--ui); color: var(--ink-soft); }
	.credit a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
	.credit a:hover { color: var(--ink); }
	.nav { display: flex; align-items: center; gap: 0.625rem; flex-shrink: 0; }
	.nav > button {
		display: grid; place-items: center; width: 34px; height: 34px;
		border: 1px solid rgb(255 255 255 / 0.22); border-radius: 999px;
		background: transparent; color: var(--ink); cursor: pointer;
	}
	.nav > button:hover:not(:disabled) { background: rgb(255 255 255 / 0.1); }
	.nav > button:disabled { opacity: 0.28; cursor: default; }
	.nav svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
	.dots { flex: 1; display: flex; justify-content: center; gap: 6px; }
	.dot { width: 9px; height: 9px; padding: 0; border-radius: 50%; border: 1px solid rgb(255 255 255 / 0.4); background: transparent; cursor: pointer; }
	.dot.on { background: var(--gold); border-color: var(--gold); }
	.explain :focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }

	@media (prefers-reduced-motion: reduce) {
		.explain, .view, .kb, .label, .card .point { animation: none !important; }
		.label, .card .point { opacity: 1; }
	}
</style>
