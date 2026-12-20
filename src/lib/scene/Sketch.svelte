<script lang="ts">
	
	import type { Scene } from '#lib/content/schema.ts';
	import { Pen, PRIMS } from './prims.ts';
	import { VIEW, place, restOf, hash } from './motion.ts';
	import { SCENE_STYLE, CRISP_KINDS, WATER_KINDS, GLOW_KINDS, NO_SHADE_KINDS, BACKED_KINDS, GRAIN_URI, type SceneStyle } from './style.ts';

	let {
		scene,
		id,
		t = 1,
		boilFps = 8
	}: {
		scene: Scene;
		id: string;
		/** Tiến độ đoạn đường của sự kiện (journey.legT). */
		t?: number;
		/** Số lần đổi nét rung mỗi giây; 0 = tắt. */
		boilFps?: number;
	} = $props();

	const uid = $props.id();
	const f = (n: number) => Math.round(n * 10) / 10;
	const shapes = $derived(scene.items.map((it, i) => PRIMS[it.k](new Pen(hash(id) + i * 977), it.p)));
	const rest = $derived(restOf(t));
	const night = $derived(scene.time === 'night');
	// Quầng nắng nằm đúng tâm mặt trời của cảnh (nếu cảnh không có mặt trời thì không vẽ).
	const sunAt = $derived.by(() => {
		const it = scene.items.find((i) => i.k === 'sun');
		if (!it) return null;
		const a = place(it, rest);
		const r = Number((it.p as Record<string, unknown> | undefined)?.r ?? 16) * a.s;
		return { x: a.x, y: a.y, r };
	});

	// Phong cách: hằng SCENE_STYLE, có thể đổi nhanh bằng ?scene=sketch|watercolor (chỉ để so sánh).
	let override = $state<SceneStyle | null>(null);
	$effect(() => {
		const q = new URLSearchParams(location.search).get('scene');
		override = q === 'sketch' || q === 'watercolor' ? q : null;
	});
	const wc = $derived((override ?? SCENE_STYLE) === 'watercolor');
	// Vài vệt màu loang trên trời, vị trí cố định theo id (khớp prerender).
	const blooms = $derived.by(() => {
		const pen = new Pen(hash(id) + 4242);
		return [0, 1, 2].map((i) => ({ cx: 60 + i * 140 + pen.j(50), cy: 20 + pen.rnd() * 70, rx: 90 + pen.rnd() * 70, ry: 40 + pen.rnd() * 30, o: 0.5 + pen.rnd() * 0.5 }));
	});

	// Khung giấy xé bám đúng thẻ: đo kích thước thật của svg rồi đổi ra tọa độ cảnh (cảnh 4:3 nằm giữa-đáy thẻ).
	let cw = $state(0);
	let ch = $state(0);
	const FRAME_PX = 12;
	const frame = $derived.by(() => {
		const w = cw || 640;
		const h = ch || 400;
		const k = Math.min(w / VIEW.w, h / VIEW.h);
		const x0 = VIEW.w / 2 - w / (2 * k);
		const x1 = VIEW.w / 2 + w / (2 * k);
		const y1 = VIEW.h;
		const y0 = VIEW.h - h / k;
		const m = FRAME_PX / k;
		return { x0, x1, y0, y1, m, o: m + 24 / k };
	});

	// Rung nhẹ bằng transform, tránh raster hóa lại bộ lọc nhiễu trên toàn cảnh.
	let boil = $state(0);
	$effect(() => {
		if (!boilFps || wc || typeof document === 'undefined') return;
		const h = setInterval(() => {
			if (!document.hidden) boil = (boil + 1) % 3;
		}, 1000 / boilFps);
		return () => clearInterval(h);
	});

	// Tách lớp: phần tử đang chuyển động (loop) nằm trong <svg> riêng, các đoạn tĩnh liền kề gộp vào <svg> tĩnh
	// có lớp ghép riêng (will-change) — mỗi khung hình chỉ vẽ lại lớp động, không vẽ lại cả cảnh. Thứ tự chồng lớp giữ nguyên.
	const MERGE_LOOPS = new Set(['bob', 'drift']);
	type Layer = { items: number[]; under: number[]; glows: number[]; kind: 'static' | 'anim' | 'glow' };
	const layered = $derived(wc && scene.items.some((it) => it.loop));
	// Hình tách khỏi lớp tĩnh: đang chuyển động, hoặc có quầng sáng (quầng pha màu "screen" nên cần <svg> riêng).
	const split = (it: Scene['items'][number]) => !!it.loop || GLOW_KINDS.has(it.k);
	const layers = $derived.by<Layer[]>(() => {
		if (!layered) return [{ items: scene.items.map((_, i) => i), under: [], glows: [], kind: 'static' }];
		const out: Layer[] = [];
		const stat = () => {
			let last = out[out.length - 1];
			if (!last || last.kind !== 'static') out.push((last = { items: [], under: [], glows: [], kind: 'static' }));
			return last;
		};
		scene.items.forEach((it, i) => {
			if (!split(it)) {
				stat().items.push(i);
				return;
			}
			const prev = out[out.length - 1];
			// Hình động liền kề cùng kiểu tịnh tiến (không cần gốc xoay, không trễ pha) gộp chung một lớp.
			if (it.loop && prev?.kind === 'anim' && MERGE_LOOPS.has(it.loop) && scene.items[prev.items[0]].loop === it.loop && !GLOW_KINDS.has(it.k)) {
				prev.items.push(i);
				[...out].reverse().find((l) => l.kind === 'static')?.under.push(i);
				return;
			}
			stat().under.push(i); // bóng đổ ở lớp tĩnh liền trước
			if (GLOW_KINDS.has(it.k)) out.push({ items: [], under: [], glows: [i], kind: 'glow' });
			// Mỗi phần tử động một lớp riêng (mỗi cái một kiểu chuyển động); phần tử tĩnh có quầng sáng thì vào lớp tĩnh kế tiếp.
			if (it.loop) out.push({ items: [i], under: [], glows: [], kind: 'anim' });
			else stat().items.push(i);
		});
		return out;
	});
	// Chuyển động của lớp động chạy trên chính phần tử <svg> (transform/opacity => trình ghép lớp lo, không vẽ lại):
	// cần gốc xoay/co giãn tính bằng px và 1 đơn vị cảnh = k px.
	const ku = $derived(Math.min((cw || 640) / VIEW.w, (ch || 400) / VIEW.h));
	let layerEls: (SVGSVGElement | undefined)[] = [];
	let origins = $state<string[]>([]);
	// Lớp động chỉ rộng bằng khung của hình (cộng lề cho biên độ chuyển động): tiết kiệm bộ nhớ lớp ghép.
	type Box = { l: number; t: number; w: number; h: number; vb: string };
	let boxes = $state<(Box | undefined)[]>([]);
	let visible = $state(true);
	$effect(() => {
		const el = layerEls[0];
		if (!el) return;
		const ro = new ResizeObserver(() => {
			cw = el.clientWidth;
			ch = el.clientHeight;
		});
		ro.observe(el);
		const io = new IntersectionObserver((e) => (visible = e[e.length - 1].isIntersecting), { rootMargin: '200px' });
		io.observe(el);
		return () => {
			ro.disconnect();
			io.disconnect();
		};
	});
	$effect(() => {
		if (!layered || !cw) return;
		void [rest, layers];
		const k = ku;
		const ox = (cw - VIEW.w * k) / 2;
		const oy = ch - VIEW.h * k;
		const nOrigins: string[] = [];
		const nBoxes: (Box | undefined)[] = [];
		layers.forEach((lay, li) => {
			if (lay.kind !== 'anim') return;
			let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, ax = 0, ay = 0;
			const mid = ['drift', 'pulse', 'buzz'].includes(String(scene.items[lay.items[0]].loop));
			lay.items.forEach((_, n) => {
				const g = layerEls[li]?.querySelectorAll<SVGGraphicsElement>('.item')[n];
				if (!g) return;
				const bb = g.getBBox();
				const m = (g.parentNode as SVGGraphicsElement).transform.baseVal.consolidate()?.matrix;
				const pt = (x: number, y: number) => (m ? new DOMPoint(x, y).matrixTransform(m) : new DOMPoint(x, y));
				for (const p of [pt(bb.x, bb.y), pt(bb.x + bb.width, bb.y), pt(bb.x, bb.y + bb.height), pt(bb.x + bb.width, bb.y + bb.height)]) {
					x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
				}
				const c = pt(bb.x + bb.width / 2, bb.y + bb.height * (mid ? 0.5 : 1));
				ax = c.x; ay = c.y;
			});
			if (!isFinite(x0)) return;
			const pad = 8 + 0.12 * Math.max(x1 - x0, y1 - y0);
			x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
			nBoxes[li] = { l: ox + x0 * k, t: oy + y0 * k, w: (x1 - x0) * k, h: (y1 - y0) * k, vb: `${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}` };
			nOrigins[li] = `${((ax - x0) * k).toFixed(1)}px ${((ay - y0) * k).toFixed(1)}px`;
		});
		origins = nOrigins;
		boxes = nBoxes;
	});
</script>

{#snippet itemG(i: number, part: 'all' | 'shadow' | 'glow' | 'body')}
	{@const it = scene.items[i]}
			{@const at = place(it, rest)}
			{@const sh = shapes[i]}
			{@const groundShape = !['sun', 'moon', 'stars', 'cloud', 'birds', 'lightning', 'ground', 'veil'].includes(it.k)}
			<g transform="translate({at.x} {at.y}) rotate({at.r}) scale({it.flip ? -at.s : at.s} {at.s})" opacity={at.o}>
					{#if part === 'all' || part === 'shadow'}
				{#if groundShape}
					<ellipse class="contact-shadow" cx="0" cy="3" rx={it.k === 'mountain' ? 52 : it.k === 'house' ? 27 : it.k === 'crowd' || it.k === 'field' ? 48 : 9} ry={it.k === 'mountain' ? 6 : 2.8} />
				{/if}
				{/if}
				{#if (part === 'all' || part === 'glow') && wc && GLOW_KINDS.has(it.k)}
					<circle class="wc-glow" cx="0" cy={it.k === 'pillarFire' ? -Number(it.p?.h ?? 170) / 2 : it.k === 'flame' ? -8 : 0} r={it.k === 'pillarFire' ? Number(it.p?.h ?? 170) * 0.6 : it.k === 'flame' ? 26 : 38} fill="url(#{uid}-glow)" />
				{/if}
					{#if part === 'all' || part === 'body'}
				<g
					class="item k-{it.k} {it.loop && !layered ? `loop-${it.loop}` : ''}"
					style:--d="{it.d ?? i * 0.18}s"
					style:--sw={1.5 / it.s}
					style:--ink={sh.ink}
				>
					{#if wc}
						{#if it.k === 'pillarFire' && !it.p?.cloud}
							<radialGradient id="{uid}-fan-{i}" gradientUnits="userSpaceOnUse" cx="0" cy={-Number(it.p?.h ?? 170) * 0.55} r={Number(it.p?.h ?? 170) * 1.15}>
								<stop offset="0" stop-color="#ffe9ad" stop-opacity="1" />
								<stop offset="0.6" stop-color="#ffe9ad" stop-opacity="0.55" />
								<stop offset="1" stop-color="#ffe9ad" stop-opacity="0" />
							</radialGradient>
						{/if}
						{@const crisp = CRISP_KINDS.has(it.k)}
						{@const big = it.k === 'ground' || it.k === 'mountain' || WATER_KINDS.has(it.k)}
						<!-- Phần tử đang chuyển động (loop) không gắn bộ lọc: tránh raster lại mỗi khung hình. -->
						<g class="wash-layer" filter={it.loop ? undefined : `url(#${uid}-${crisp || it.k === 'cloud' ? 'wcfig' : big ? 'wcbig' : 'wc'})`}>
							{#if BACKED_KINDS.has(it.k)}
								<!-- Lót giấy đặc dưới thân hình: chặn chân trời, mép sông, tường gạch lộ xuyên qua màu trong. -->
								{#each sh.wc?.wash ?? sh.wash as w, k (k)}
									{#if !w.flat && (w.o ?? 0.6) >= 0.4}<path class="wash backing" d={w.d} />{/if}
								{/each}
							{/if}
							{#each sh.wc?.wash ?? sh.wash as w, k (k)}
								{#if w.soft}
									<path class="wash" d={w.d} fill="url(#{uid}-fan-{i})" fill-opacity={w.o ?? 0.2} />
								{:else}
								<path class="wash" d={w.d} fill={w.c} fill-opacity={(w.o ?? 0.6) * (night ? 0.8 : 0.9)} stroke={w.c} stroke-opacity={crisp ? 0.35 : 0.5} stroke-width="0.9" stroke-linejoin="round" />
								{/if}
								{#if !w.soft && !crisp && !NO_SHADE_KINDS.has(it.k) && !w.flat && (w.o ?? 0.6) > 0.4}
									<path class="wash" d={w.d} fill="url(#{uid}-shade)" style:mix-blend-mode={layered ? undefined : 'multiply'} />
									<path class="wash" d={w.d} fill="url(#{uid}-lit)" />
								{/if}
							{/each}
						</g>
					{:else}
						<g class="wash-layer" filter="url(#{uid}-paint)">
							{#each sh.wash as w, k (k)}
								<path class="wash" d={w.d} fill={w.c} fill-opacity={w.o ?? 0.6} />
							{/each}
						</g>
					{/if}
					{#each (wc ? sh.wc?.lines : undefined) ?? sh.lines as d, k (k)}
						{#if !wc}<path class="ghost" {d} />{/if}
						<path class="ln" {d} pathLength="1" style:--k={k} />
					{/each}
				</g>
					{/if}
			</g>
{/snippet}

{#snippet deckleG()}
		<!-- Viền giấy xé: khung kem ôm tranh, mép trong lởm chởm; phần ngoài rất xa là mảng phẳng không lọc. -->
		<g class="deckle" aria-hidden="true">
			<path
				filter="url(#{uid}-deckle)"
				fill-rule="evenodd"
				d="M{f(frame.x0 - frame.o)} {f(frame.y0 - frame.o)}H{f(frame.x1 + frame.o)}V{f(frame.y1 + frame.o)}H{f(frame.x0 - frame.o)}ZM{f(frame.x0 + frame.m)} {f(frame.y0 + frame.m)}V{f(frame.y1 - frame.m)}H{f(frame.x1 - frame.m)}V{f(frame.y0 + frame.m)}Z"
			/>
			<rect x={frame.x0 - frame.o - 2000} y={frame.y0 - frame.o - 700} width={frame.x1 - frame.x0 + 2 * frame.o + 4000} height="700" />
			<rect x={frame.x0 - frame.o - 2000} y={frame.y1 + frame.o} width={frame.x1 - frame.x0 + 2 * frame.o + 4000} height="700" />
			<rect x={frame.x0 - frame.o - 2000} y={frame.y0 - frame.o - 1} width="2000" height={frame.y1 - frame.y0 + 2 * frame.o + 2} />
			<rect x={frame.x1 + frame.o} y={frame.y0 - frame.o - 1} width="2000" height={frame.y1 - frame.y0 + 2 * frame.o + 2} />
		</g>
{/snippet}

{#each layers as lay, li (li)}
<svg bind:this={layerEls[li]} class="sketch {lay.kind === 'anim' ? `anim-${scene.items[lay.items[0]].loop}` : ''}" class:screen={lay.kind === 'glow'} style:--d={lay.kind === 'anim' ? `${scene.items[lay.items[0]].d ?? lay.items[0] * 0.18}s` : undefined} style:--k="{ku}px" style:transform-origin={lay.kind === 'anim' ? origins[li] : undefined} style:inset={boxes[li] ? 'auto' : undefined} style:left={boxes[li] ? `${boxes[li]!.l}px` : undefined} style:top={boxes[li] ? `${boxes[li]!.t}px` : undefined} style:width={boxes[li] ? `${boxes[li]!.w}px` : undefined} style:height={boxes[li] ? `${boxes[li]!.h}px` : undefined} class:idle={!visible && lay.kind === 'anim'} class:night class:wc class:layered viewBox={boxes[li] ? boxes[li]!.vb : `0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMax meet" role={li === 0 ? 'img' : undefined} aria-hidden={li === 0 ? undefined : true} aria-label={li === 0 ? scene.alt : undefined}>
	{#if li === 0}
	<defs>
		<!-- Lớp màu trời: tính theo khung cảnh (không theo cả tấm nền) để đỉnh tranh luôn đậm nhất; màu lấy từ CSS theo giao diện. -->
		<linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VIEW.h}>
			<stop offset="0" class="sky-a" />
			<stop offset={night ? 0.9 : 0.62} class="sky-b" />
		</linearGradient>
		<linearGradient id="{uid}-haze" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color={night ? '#9ba8bd' : '#fff8e7'} stop-opacity="0" />
			<stop offset="1" stop-color={night ? '#c9c3ac' : '#fff8e7'} stop-opacity={night ? 0.12 : 0.34} />
		</linearGradient>
		<radialGradient id="{uid}-vignette" cx="50%" cy="42%" r="72%">
			<stop offset="0.66" stop-color="#17130f" stop-opacity="0" />
			<stop offset="1" stop-color="#17130f" stop-opacity={night ? 0.3 : 0.08} />
		</radialGradient>
		<filter id="{uid}-paint" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
			<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="17" result="noise" />
			<feDisplacementMap in="SourceGraphic" in2="noise" scale="0.72" xChannelSelector="R" yChannelSelector="G" />
		</filter>
		<filter id="{uid}-grain" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="31" />
			<feColorMatrix type="saturate" values="0" />
		</filter>
		{#if wc}
			<!-- Màu nước: loang mép (dịch điểm + nhòe nhẹ) và hạt sắc tố; chỉ áp vào lớp màu, không đụng nét mực. -->
			<filter id="{uid}-wc" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
				<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="t" />
				<feDisplacementMap in="SourceGraphic" in2="t" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="d" />
				<feGaussianBlur in="d" stdDeviation="0.45" result="b" />
				<feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="4" result="g0" />
				<feColorMatrix in="g0" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g" />
				<feComposite in="b" in2="g" operator="arithmetic" k1="0.16" k2="0.9" k3="0" k4="0" />
			</filter>
			<filter id="{uid}-wcfig" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
				<feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="12" result="t" />
				<feDisplacementMap in="SourceGraphic" in2="t" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="d" />
				<feGaussianBlur in="d" stdDeviation="0.25" />
			</filter>
			<filter id="{uid}-wcbig" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
				<feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="8" result="t" />
				<feDisplacementMap in="SourceGraphic" in2="t" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="d" />
				<feGaussianBlur in="d" stdDeviation="0.8" result="b" />
				<feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="6" result="g0" />
				<feColorMatrix in="g0" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g" />
				<feComposite in="b" in2="g" operator="arithmetic" k1="0.16" k2="0.9" k3="0" k4="0" />
			</filter>
			<radialGradient id="{uid}-bloom">
				<stop offset="0" stop-color={night ? '#6b5a7a' : '#f2c9a0'} stop-opacity={night ? 0.22 : 0.3} />
				<stop offset="0.55" stop-color={night ? '#3a4a78' : '#a9c7e4'} stop-opacity={night ? 0.14 : 0.16} />
				<stop offset="1" stop-color="#ffffff" stop-opacity="0" />
			</radialGradient>
			<radialGradient id="{uid}-glow">
				<stop offset="0" stop-color={night ? '#ffb55a' : '#ffd986'} stop-opacity="0.75" />
				<stop offset="0.45" stop-color={night ? '#f08a3a' : '#f6b45a'} stop-opacity="0.3" />
				<stop offset="1" stop-color="#f0a03a" stop-opacity="0" />
			</radialGradient>
			<!-- Ánh sáng/bóng trên từng mảng màu: sáng ở đỉnh, đậm dần xuống đáy (theo khung từng hình). -->
			<linearGradient id="{uid}-lit" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color={night ? '#d8c6a8' : '#fff6e0'} stop-opacity={night ? 0.16 : 0.34} />
				<stop offset="0.6" stop-color="#fff6e0" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="{uid}-shade" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0.4" stop-color="#3a2a4a" stop-opacity="0" />
				<stop offset="1" stop-color="#3a2a4a" stop-opacity={night ? 0.1 : 0.12} />
			</linearGradient>
			<filter id="{uid}-deckle" x="-5%" y="-5%" width="110%" height="110%">
				<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="5" result="n" />
				<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
			</filter>
			<pattern id="{uid}-tooth" width="160" height="160" patternUnits="userSpaceOnUse">
				<image href={GRAIN_URI} width="160" height="160" />
			</pattern>
		{/if}
	</defs>
	{#if wc}<rect class="paper-bg" x="-800" y="-600" width="2000" height="1400" />{/if}
	<rect x="-800" y="-600" width="2000" height="1000" fill="url(#{uid}-sky)" />
	{#if wc}
		<g class="wc-sky" aria-hidden="true">
			{#each blooms as b, i (i)}
				<ellipse cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill="url(#{uid}-bloom)" opacity={b.o} />
			{/each}
		</g>
	{/if}
	{#if !night && sunAt}<circle class="sun-halo" cx={sunAt.x} cy={sunAt.y} r={sunAt.r * 3.2} />{/if}
	<rect class="atmosphere" x={wc ? -800 : -40} y="130" width={wc ? 2000 : 480} height="210" fill="url(#{uid}-haze)" />
	{/if}
	<g transform={boilFps && !wc ? `translate(${[0, 0.35, -0.35][boil]} ${[0, -0.25, 0.25][boil]})` : undefined}>
		{#each lay.items as i (i)}{@render itemG(i, layered && split(scene.items[i]) ? 'body' : 'all')}{/each}
		{#each lay.under as i (i)}{@render itemG(i, 'shadow')}{/each}
		{#each lay.glows as i (i)}{@render itemG(i, 'glow')}{/each}
	</g>
	{#if !layered && li === layers.length - 1}
	{#if wc}
		<rect class="paper-tooth" x="-800" y="-600" width="2000" height="1400" fill="url(#{uid}-tooth)" />
		{#if night}<rect class="lamp-wash" x="-800" y="-600" width="2000" height="1400" />{/if}
		<!-- Viền giấy xé: khung kem ôm tranh, mép trong lởm chởm; phần ngoài rất xa là mảng phẳng không lọc. -->
		{@render deckleG()}
	{:else}
		<rect class="paper-grain" x="0" y="0" width={VIEW.w} height={VIEW.h} filter="url(#{uid}-grain)" />
	{/if}
	{/if}
	{#if !wc && li === layers.length - 1}<rect class="vignette" x="0" y="0" width={VIEW.w} height={VIEW.h} fill="url(#{uid}-vignette)" />{/if}
</svg>
{/each}
{#if layered}
	<svg class="sketch blend" class:night class:wc viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect class="paper-tooth" x="-800" y="-600" width="2000" height="1400" fill="url(#{uid}-tooth)" /></svg>
	{#if night}<svg class="sketch blend" class:night class:wc viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect class="lamp-wash" x="-800" y="-600" width="2000" height="1400" /></svg>{/if}
	<svg class="sketch layered" class:night class:wc viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">{@render deckleG()}</svg>
{/if}


<style>
	.sketch {
		position: absolute;
		inset: 0;
		width: var(--scene-width, 100%);
		height: var(--scene-height, 100%);
		display: block;
	}
	/*
	 * Màu trời loãng trên giấy. Ban ngày: một lớp xanh nhạt ở đỉnh tranh, tan hết trước đường chân trời.
	 * Ban đêm: phủ cả tranh; trên giấy sáng phải đủ nhạt để nét mực nâu còn đọc được, trên giấy tối thì
	 * đậm hẳn vì nét mực đã chuyển sang màu kem.
	 */
	.sketch {
		--sky-a: #8fb6ea;
		--sky-a-o: 0.3;
		--sky-b: #8fb6ea;
		--sky-b-o: 0;
	}
	.sketch.night {
		--sky-a: #1b2746;
		--sky-a-o: 0.64;
		--sky-b: #34456c;
		--sky-b-o: 0.42;
	}
	:global(:root[data-theme='dark']) .sketch {
		--sky-a: #4a6b88;
		--sky-a-o: 0.3;
		--sky-b: #4a6b88;
	}
	/* Cảnh ngày trên giao diện tối: trời chạng vạng phủ kín, không để mảng đen trống. */
	:global(:root[data-theme='dark']) .sketch.wc:not(.night) {
		--sky-a: #2a3556;
		--sky-a-o: 1;
		--sky-b: #6d5766;
		--sky-b-o: 1;
		--wc-ink: #4b3828;
		--wc-ink-o: 0.5;
		--wc-bg-o: 0.1;
	}
	:global(:root[data-theme='dark']) .sketch.wc.night {
		--wc-ink: #d6b78f;
		--wc-ink-o: 0.42;
		--wc-bg-o: 0.07;
	}
	:global(:root[data-theme='dark']) .sketch.night {
		--sky-a: #121c36;
		--sky-a-o: 0.94;
		--sky-b: #2b3b5e;
		--sky-b-o: 0.5;
	}
	:global(:root[data-theme='dark']) .sketch.wc.night .k-person .ln,
	:global(:root[data-theme='dark']) .sketch.wc.night .k-crowd .ln {
		stroke: #4b3828;
		opacity: 0.55;
	}
	:global(:root[data-theme='dark']) .sketch.wc:not(.night) .k-ground {
		filter: brightness(0.87);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .sketch.wc.night .k-person .ln,
		:global(:root:not([data-theme='light'])) .sketch.wc.night .k-crowd .ln {
			stroke: #4b3828;
			opacity: 0.55;
		}
		:global(:root:not([data-theme='light'])) .sketch.wc:not(.night) .k-ground {
			filter: brightness(0.87);
		}
		:global(:root:not([data-theme='light'])) .sketch {
			--sky-a: #4a6b88;
			--sky-a-o: 0.3;
			--sky-b: #4a6b88;
		}
		:global(:root:not([data-theme='light'])) .sketch.wc .k-cloud .wash-layer {
			opacity: 0.5;
			filter: blur(1.4px);
		}
		:global(:root:not([data-theme='light'])) .sketch.wc .atmosphere {
			opacity: 0.35;
		}
		:global(:root:not([data-theme='light'])) .sketch.wc .k-waveWall .ln,
		:global(:root:not([data-theme='light'])) .sketch.wc .k-river .ln,
		:global(:root:not([data-theme='light'])) .sketch.wc .k-pool .ln {
			opacity: 0.16;
		}
		:global(:root:not([data-theme='light'])) .sketch.wc:not(.night) {
			--sky-a: #2a3556;
			--sky-a-o: 1;
			--sky-b: #6d5766;
			--sky-b-o: 1;
			--wc-ink: #4b3828;
			--wc-ink-o: 0.5;
			--wc-bg-o: 0.1;
		}
		:global(:root:not([data-theme='light'])) .sketch.wc.night {
			--wc-ink: #d6b78f;
			--wc-ink-o: 0.42;
			--wc-bg-o: 0.07;
		}
		:global(:root:not([data-theme='light'])) .sketch.night {
			--sky-a: #121c36;
			--sky-a-o: 0.94;
			--sky-b: #2b3b5e;
			--sky-b-o: 0.5;
		}
	}
	.sky-a {
		stop-color: var(--sky-a);
		stop-opacity: var(--sky-a-o);
	}
	.sky-b {
		stop-color: var(--sky-b);
		stop-opacity: var(--sky-b-o);
	}
	.sun-halo {
		fill: #f8d98a;
		opacity: 0.18;
		filter: blur(12px);
	}
	.atmosphere {
		pointer-events: none;
	}
	:global(:root[data-theme='dark']) .sketch.wc .atmosphere {
		opacity: 0.35;
	}
	.contact-shadow {
		fill: #55452f;
		opacity: 0.13;
		filter: blur(2.4px);
		pointer-events: none;
	}
	.paper-tooth {
		pointer-events: none;
		opacity: 0.11;
		mix-blend-mode: multiply;
	}
	.sketch.night .paper-tooth {
		opacity: 0.07;
	}
	.deckle {
		fill: var(--paper, #f7f3e8);
		pointer-events: none;
	}
	:global(:root[data-theme='dark']) .deckle {
		fill: #201b16;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .deckle {
			fill: #201b16;
		}
	}
	/* Đèn dầu: một lớp ấm, dịu phủ cuối để bản đêm bớt gắt và bớt bão hòa. */
	.lamp-wash {
		fill: #8a5a2a;
		opacity: 0.1;
		mix-blend-mode: multiply;
		pointer-events: none;
	}
	.wc-glow {
		pointer-events: none;
		mix-blend-mode: screen;
	}
	/* Cảnh tách lớp: mỗi <svg> là một lớp ghép riêng, nên bỏ pha trộn xuyên lớp (quầng sáng dùng alpha thường). */
	.layered.idle {
		animation: none !important;
	}
	.layered .wc-glow {
		mix-blend-mode: normal;
	}
	.screen {
		mix-blend-mode: screen;
		pointer-events: none;
	}
	.layered .paper-tooth,
	.blend .paper-tooth,
	.blend .lamp-wash {
		mix-blend-mode: normal;
	}
	.blend {
		pointer-events: none;
		mix-blend-mode: multiply;
	}
	/* Nét mực mảnh, ấm, nằm dưới màu; đêm thì dịu đi cho khỏi chói. */
	.wc .ln {
		stroke: var(--wc-ink, var(--ink, var(--sketch-ink)));
		stroke-width: calc(var(--sw) * 0.65);
		opacity: var(--wc-ink-o, 0.45);
	}
	/* Giao diện tối: nền xa (chân trời, đồi, mép sông) gần như không nét, để mảng màu tự tách; chủ thể giữ nét mảnh ấm. */
	.wc .k-ground .ln,
	.wc .k-mountain .ln,
	.wc .k-field .ln {
		opacity: var(--wc-bg-o, 0.45);
	}
	.paper-bg {
		fill: var(--paper, #f7f3e8);
	}
	.backing {
		fill: var(--paper, #f7f3e8);
		stroke: none;
	}
	/* Cụm mây trên trời tối: dịu và mờ, nhìn không thấy đường giao của các elip. */
	:global(:root[data-theme='dark']) .sketch.wc .k-cloud .wash-layer {
		opacity: 0.5;
		filter: blur(1.4px);
	}
	/* Nét sóng trên nước: trắng bọt thay vì mực đen. */
	.wc .k-waveWall .ln,
	.wc .k-river .ln,
	.wc .k-pool .ln {
		stroke: #eef6f8;
		opacity: 0.38;
	}
	:global(:root[data-theme='dark']) .sketch.wc .k-waveWall .ln,
	:global(:root[data-theme='dark']) .sketch.wc .k-river .ln,
	:global(:root[data-theme='dark']) .sketch.wc .k-pool .ln {
		opacity: 0.16;
	}
	.wc .k-cloud .ln {
		opacity: 0.2;
	}
	.wc .k-pillarFire .ln {
		opacity: 0.15;
		stroke: #ffe4a0;
	}

	.sketch.night.wc .wash-layer {
		opacity: 0.88;
	}
	.paper-grain,
	.vignette {
		pointer-events: none;
	}
	.paper-grain {
		opacity: 0.055;
		mix-blend-mode: multiply;
	}
	.vignette {
		opacity: 0.8;
	}
	.ln,
	.ghost {
		fill: none;
		stroke: var(--ink, var(--sketch-ink));
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ln {
		stroke-width: calc(var(--sw) * 1.05);
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
		animation: draw 0.9s cubic-bezier(0.5, 0, 0.3, 1) forwards;
		animation-delay: calc(var(--d) + var(--k) * 0.06s);
	}
	/* Nét thứ hai lệch nhẹ, mảnh hơn: cảm giác phác lại hai lần. */
	.ghost {
		stroke-width: calc(var(--sw) * 0.52);
		transform: translate(0.7px, 0.5px);
		opacity: 0.35;
		animation: fade 0.6s forwards;
		animation-delay: calc(var(--d) + 0.5s);
		--to: 0.35;
	}
	.wash {
		opacity: 1;
		animation: fade 0.8s forwards;
		animation-delay: calc(var(--d) + 0.35s);
		--to: 1;
	}
	@keyframes draw {
		from { stroke-dashoffset: 1; }
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes fade {
		from { opacity: 0; }
		to {
			opacity: var(--to);
		}
	}

	.item {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.loop-flicker {
		animation: flicker 0.9s ease-in-out infinite;
	}
	.loop-sway {
		animation: sway 4s ease-in-out infinite alternate;
	}
	.loop-drift {
		transform-origin: 50% 50%;
		animation: drift 9s ease-in-out infinite alternate;
	}
	.loop-bob {
		animation: bob 1.3s ease-in-out infinite alternate;
	}
	.loop-pulse {
		transform-origin: 50% 50%;
		animation: pulse 3s ease-in-out infinite alternate;
	}
	.loop-flash {
		animation: flash 3.4s linear infinite;
		animation-delay: var(--d);
	}
	.loop-fall {
		animation: fall 1.1s linear infinite;
		animation-delay: var(--d);
	}
	.loop-hop {
		animation: hop 1.6s ease-out infinite;
		animation-delay: var(--d);
	}
	.loop-buzz {
		transform-origin: 50% 50%;
		animation: buzz 0.5s steps(2) infinite;
		animation-delay: var(--d);
	}
	@keyframes buzz {
		0% {
			transform: translate(0, 0);
		}
		25% {
			transform: translate(1.5px, -1px);
		}
		50% {
			transform: translate(-1px, 1.5px);
		}
		75% {
			transform: translate(-1.5px, -0.5px);
		}
	}
	@keyframes fall {
		from {
			transform: translateY(-14px);
			opacity: 0;
		}
		25%,
		75% {
			opacity: 1;
		}
		to {
			transform: translateY(14px);
			opacity: 0;
		}
	}
	@keyframes hop {
		0%,
		60%,
		100% {
			transform: translateY(0);
		}
		75% {
			transform: translateY(-7px);
		}
	}
	@keyframes flicker {
		0%,
		100% {
			transform: scale(1, 1);
		}
		30% {
			transform: scale(1.05, 0.95);
		}
		65% {
			transform: scale(0.96, 1.06);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}
	@keyframes drift {
		from {
			transform: translateX(-7px);
		}
		to {
			transform: translateX(7px);
		}
	}
	@keyframes bob {
		to {
			transform: translateY(-1.6px);
		}
	}
	@keyframes pulse {
		to {
			transform: scale(1.06);
		}
	}
	@keyframes flash {
		0%,
		22%,
		100% {
			opacity: 0;
		}
		3%,
		10% {
			opacity: 1;
		}
		6% {
			opacity: 0.2;
		}
	}

	/* Lớp động: chuyển động nằm trên phần tử <svg> (ghép lớp trên GPU). Gốc xoay tính ở script. */
	.anim-flicker { animation: a-flicker 0.9s ease-in-out infinite; }
	.anim-sway { animation: a-sway 4s ease-in-out infinite alternate; }
	.anim-drift { animation: a-drift 9s ease-in-out infinite alternate; }
	.anim-bob { animation: a-bob 1.3s ease-in-out infinite alternate; }
	.anim-pulse { animation: a-pulse 3s ease-in-out infinite alternate; }
	.anim-flash { animation: flash 3.4s linear infinite; animation-delay: var(--d); }
	.anim-fall { animation: a-fall 1.1s linear infinite; animation-delay: var(--d); }
	.anim-hop { animation: a-hop 1.6s ease-out infinite; animation-delay: var(--d); }
	.anim-buzz { animation: a-buzz 0.5s steps(2) infinite; animation-delay: var(--d); }
	@keyframes a-buzz {
		0% { transform: translate(0, 0); }
		25% { transform: translate(calc(var(--k) * 1.5), calc(var(--k) * -1)); }
		50% { transform: translate(calc(var(--k) * -1), calc(var(--k) * 1.5)); }
		75% { transform: translate(calc(var(--k) * -1.5), calc(var(--k) * -0.5)); }
	}
	@keyframes a-fall {
		from { transform: translateY(calc(var(--k) * -14)); opacity: 0; }
		25%, 75% { opacity: 1; }
		to { transform: translateY(calc(var(--k) * 14)); opacity: 0; }
	}
	@keyframes a-hop {
		0%, 60%, 100% { transform: translateY(0); }
		75% { transform: translateY(calc(var(--k) * -7)); }
	}
	@keyframes a-flicker {
		0%, 100% { transform: scale(1, 1); }
		30% { transform: scale(1.05, 0.95); }
		65% { transform: scale(0.96, 1.06); }
	}
	@keyframes a-sway { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
	@keyframes a-drift { from { transform: translateX(calc(var(--k) * -7)); } to { transform: translateX(calc(var(--k) * 7)); } }
	@keyframes a-bob { to { transform: translateY(calc(var(--k) * -1.6)); } }
	@keyframes a-pulse { to { transform: scale(1.06); } }

	@media (prefers-reduced-motion: reduce) {
		.layered { animation: none !important; }
		.ln,
		.ghost,
		.wash,
		.item {
			animation: none !important;
		}
		.ln {
			stroke-dashoffset: 0;
		}
		.ghost {
			opacity: 0.35;
		}
		.wash {
			opacity: 1;
		}
	}
</style>
