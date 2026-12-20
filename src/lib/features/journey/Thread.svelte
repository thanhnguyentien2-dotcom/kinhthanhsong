<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	/**
	 * Sợi chỉ hành trình: cả sách là một đường kẻ chạy dọc mép trang, mỗi sự kiện một mốc, đầu mỗi phần
	 * là một mốc hình thoi kèm số La Mã (màn hình rộng thì có cả tên phần viết bên cạnh, như mục lục ở lề).
	 * Đoạn đã đọc tô mực, chỗ đang đọc là đốm lửa. Cuộn trang thì đốm lửa đi theo.
	 * flat = điện thoại: sợi chỉ nằm ngang dưới thanh trên như một cây thước, có vạch chia phần; chỉ để xem.
	 */
	let { bundle, journey, onjourney, flat = false }: {
		bundle: BookBundle;
		journey: Journey;
		onjourney?: () => void;
		flat?: boolean;
	} = $props();

	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	const total = $derived(bundle.events.length);
	/** Các phần phủ kín mọi sự kiện; sách chưa chia phần (hoặc có sự kiện trước phần đầu) thì thêm một nhóm không tên. */
	const groups = $derived.by(() => {
		const acts = actRanges(bundle).filter((a) => a.from >= 0);
		const out: { n: number; title: string; label: string; from: number; to: number }[] = [];
		if (!acts.length || acts[0].from > 0) out.push({ n: 0, title: '', label: '', from: 0, to: (acts[0]?.from ?? total) - 1 });
		acts.forEach((a, k) =>
			out.push({ n: k + 1, title: a.act.title, label: t('actN', { i: ROMAN[k] ?? k + 1, t: a.act.title }), from: a.from, to: a.to })
		);
		return out;
	});
	const at = (i: number) => ((i + 0.5) / total) * 100;

	// Bàn phím: cả sợi chỉ là một điểm dừng Tab (mốc đang đọc); ↑/↓, Home/End đi giữa các mốc, Enter để tới.
	// Tên phần bấm chuột được cho tiện nhưng không chiếm thêm điểm dừng Tab (mốc hình thoi ngay cạnh làm cùng việc).
	let focusIdx = $state(-1);
	const tabStop = $derived(focusIdx >= 0 ? focusIdx : journey.index);
	function roving(rail: HTMLElement) {
		const onKey = (e: KeyboardEvent) => {
			const el = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
			if (!el || e.metaKey || e.ctrlKey || e.altKey) return;
			const i = +el.dataset.i!;
			let to: number;
			if (e.key === 'ArrowDown') to = i + 1;
			else if (e.key === 'ArrowUp') to = i - 1;
			else if (e.key === 'Home') to = 0;
			else if (e.key === 'End') to = total - 1;
			else return;
			// Chặn lại để phím tắt toàn trang (Home/End = về đầu/cuối sách) không chạy khi đang dò trên sợi chỉ.
			e.preventDefault();
			to = Math.min(Math.max(to, 0), total - 1);
			focusIdx = to;
			rail.querySelector<HTMLElement>(`[data-i="${to}"]`)?.focus();
		};
		const onOut = (e: FocusEvent) => {
			if (!rail.contains(e.relatedTarget as Node | null)) focusIdx = -1;
		};
		rail.addEventListener('keydown', onKey);
		rail.addEventListener('focusout', onOut);
		return {
			destroy() {
				rail.removeEventListener('keydown', onKey);
				rail.removeEventListener('focusout', onOut);
			}
		};
	}
</script>

{#if flat}
	<div class="flat" aria-hidden="true">
		{#each groups as g (g.from)}
			{#if g.from > 0}<i class:done={g.from <= journey.index} style:left="{(g.from / total) * 100}%"></i>{/if}
		{/each}
		<span class="walked" style:width="{at(journey.index)}%"></span>
		<span class="here" style:left="clamp(7px, {at(journey.index)}%, calc(100% - 7px))"></span>
	</div>
{:else}
	<nav class="thread" aria-label={t('timeline')} style:--n={total}>
		<button type="button" class="end" onclick={onjourney} aria-label={t('openJourney')} title={t('openJourney')} aria-keyshortcuts="[">
			<span class="end-label">{t('journeyTitle')}</span>
			<span class="end-icon"><Icon name="list" size={18} /></span>
		</button>
		<div class="rail" use:roving>
			<span class="line" aria-hidden="true"></span>
			<span class="walked" style:height="{at(journey.index)}%" aria-hidden="true"></span>
			<span class="here" class:playing={journey.playing} style:top="{at(journey.index)}%" aria-hidden="true"><b>{journey.index + 1}</b></span>
			<ol class="acts">
				{#each groups as g (g.from)}
					<li class="act" class:cur={journey.index >= g.from && journey.index <= g.to} style:flex-grow={g.to - g.from + 1}>
						{#if g.title}
							<button type="button" class="act-name" tabindex="-1" onclick={() => journey.goto(g.from, true)} title={g.label}>
								<b>{ROMAN[g.n - 1] ?? g.n}</b><span>{g.title}</span>
							</button>
						{/if}
						<ol aria-label={g.label || undefined}>
							{#each bundle.events.slice(g.from, g.to + 1) as e, k (e.id)}
								{@const i = g.from + k}
								<li>
									<button
										type="button"
										class="mark"
										class:done={i < journey.index}
										class:now={i === journey.index}
										class:first={k === 0 && !!g.title}
										data-i={i}
										tabindex={i === tabStop ? 0 : -1}
										onclick={() => journey.goto(i, true)}
										aria-label="{i + 1}. {e.title}"
										aria-current={i === journey.index ? 'step' : undefined}
									>
										<span class="tip">
											<i>{i + 1}</i>
											<span><em>{e.title}</em><small>{refLabel(bundle.meta.abbr, e.refs)}</small></span>
										</span>
									</button>
								</li>
							{/each}
						</ol>
					</li>
				{/each}
			</ol>
		</div>
		<span class="count" title={t('nEvents', { n: total })}>{total}</span>
	</nav>
{/if}

<style>
	/* --x: vị trí đường chỉ tính từ mép trái. Hẹp: chỉ có số La Mã bên trái đường; từ 1280px: thêm cột tên phần. */
	.thread { --x:40px; position:relative; display:flex; flex-direction:column; gap:10px; width:60px; padding:12px 0 14px; }
	.end { display:flex; align-items:center; justify-content:flex-end; gap:10px; flex:none; width:calc(var(--x) + 20px); height:44px; padding:0; border:0; background:none; color:var(--text-2); cursor:pointer; }
	.end-label { display:none; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:.14em; text-transform:uppercase; }
	.end-icon { display:grid; place-items:center; flex:none; width:40px; height:40px; border:1px solid var(--border-strong); border-radius:50%; transition:border-color .15s, color .15s; }
	.end:hover { color:var(--text); }
	.end:hover .end-icon { border-color:var(--text); }
	.end:focus-visible { outline:none; }
	.end:focus-visible .end-icon { outline:2px solid var(--text); outline-offset:2px; }
	.count { width:44px; margin-left:calc(var(--x) - 22px); font:600 0.6875rem/1 var(--font-ui); letter-spacing:.08em; color:var(--text-2); text-align:center; }

	.rail { position:relative; flex:1; min-height:0; width:100%; container-type:size; --pitch:calc(100cqh / var(--n)); --dot:clamp(4px, calc(var(--pitch) * 0.42), 7px); }
	.line { position:absolute; left:var(--x); top:0; bottom:0; border-left:1.5px dashed var(--border-strong); translate:-0.75px 0; }
	.walked { position:absolute; left:var(--x); top:0; width:2.5px; margin-left:-1.25px; border-radius:2px; background:var(--text); transition:height .5s var(--ease); }
	.here { --d:clamp(20px, calc(var(--pitch) * 1.7), 26px); position:absolute; left:var(--x); z-index:2; display:grid; place-items:center; width:var(--d); height:var(--d); margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2); border-radius:50%; background:var(--fire); color:#2a1806; box-shadow:0 0 0 3px var(--surface); pointer-events:none; transition:top .5s var(--ease); }
	.here b { font:700 0.6875rem/1 var(--font-ui); }
	/* Vòng lan chỉ hiện khi đang tự chạy: lúc đọc thì mép trang đứng yên. */
	.here.playing::after { content:''; position:absolute; inset:-7px; border-radius:50%; border:1.5px solid var(--fire); opacity:0; animation:ping 2.2s ease-out infinite; }
	@keyframes ping { 0% { transform:scale(.6); opacity:.8; } 100% { transform:scale(1.25); opacity:0; } }

	ol { margin:0; padding:0; list-style:none; }
	.acts { position:absolute; inset:0; display:flex; flex-direction:column; }
	.act { position:relative; display:flex; flex:1 1 0; min-height:0; }
	.act > ol { display:flex; flex-direction:column; flex:1; min-width:0; }
	.act > ol > li { flex:1; min-height:0; }

	/* Số La Mã (và tên phần) ngang hàng với mốc hình thoi đầu phần. */
	.act-name { position:absolute; z-index:1; left:0; top:calc(var(--pitch) / 2 - 0.5rem); width:calc(var(--x) - 17px); max-height:100%; padding:0; overflow:hidden; border:0; background:none; color:var(--text-2); text-align:right; cursor:pointer; }
	.act-name b { font:600 0.6875rem/1rem var(--font-serif); letter-spacing:.02em; color:var(--rubric); }
	.act-name span { display:none; }
	.act.cur .act-name b { font-weight:800; }

	.mark { position:relative; display:block; width:100%; height:100%; padding:0; border:0; background:none; cursor:pointer; }
	.mark::before { content:''; position:absolute; left:var(--x); top:50%; width:var(--dot); height:var(--dot); margin:calc(var(--dot) / -2) 0 0 calc(var(--dot) / -2); border:1.5px solid var(--border-strong); border-radius:50%; background:var(--surface); transition:scale .15s var(--ease), border-color .15s; }
	.mark.first::before { --dot:clamp(7px, calc(var(--pitch) * 0.6), 9px); border-radius:1px; rotate:45deg; }
	.mark.done::before { border-color:var(--text); background:var(--text); }
	.mark.now::before { opacity:0; }
	.mark:hover::before, .mark:focus-visible::before { scale:1.7; border-color:var(--rubric); background:var(--surface); opacity:1; }
	.mark:focus-visible { outline:none; }
	.mark:focus-visible::after { content:''; position:absolute; z-index:3; left:calc(var(--x) - 13px); top:50%; width:26px; height:26px; margin-top:-13px; border:2px solid var(--text); border-radius:50%; }

	/* Nhãn khi rê chuột hoặc focus: mảnh giấy in ngược (nền mực), số, tên sự kiện, đoạn Kinh Thánh. */
	.tip { position:absolute; left:calc(var(--x) + 20px); top:50%; z-index:6; display:flex; align-items:baseline; gap:10px; width:max-content; max-width:min(22rem, 60vw); padding:8px 14px 9px 12px; border-radius:3px; background:var(--text); color:var(--surface); box-shadow:var(--shadow); text-align:left; translate:-4px -50%; opacity:0; visibility:hidden; pointer-events:none; transition:opacity .12s, translate .15s var(--ease), visibility 0s .15s; }
	.tip::before { content:''; position:absolute; left:-4px; top:50%; width:9px; height:9px; margin-top:-4.5px; background:var(--text); rotate:45deg; }
	.tip i { flex:none; min-width:1.25em; font:700 0.75rem/1.4 var(--font-ui); font-style:normal; letter-spacing:.04em; opacity:.7; text-align:right; }
	.tip > span { display:flex; flex-direction:column; gap:2px; min-width:0; }
	.tip em { font:italic 500 0.9375rem/1.3 var(--font-serif); }
	.tip small { font:500 0.75rem/1.4 var(--font-ui); letter-spacing:.02em; opacity:.72; }
	.mark:hover .tip, .mark:focus-visible .tip { opacity:1; visibility:visible; translate:0 -50%; transition-delay:0s; }

	@media (min-width:1280px) {
		.thread { --x:142px; width:168px; }
		.end-label { display:block; }
		.act-name { top:calc(var(--pitch) / 2 - 0.5625rem); width:calc(var(--x) - 22px); padding-left:14px; line-height:1.125rem; text-wrap:balance; transition:color .15s; }
		.act-name b { margin-right:0.5em; }
		.act-name span { display:inline; font:italic 400 0.8125rem/1.125rem var(--font-serif); }
		.act-name:hover { color:var(--text); }
		.act-name:hover span { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:3px; }
		.act.cur .act-name { color:var(--text); }
		.act.cur .act-name span { font-style:normal; font-weight:600; }
		/* Cửa sổ thấp, mốc dày: bỏ tên phần, chỉ giữ số. */
		@container (max-height:430px) {
			.act-name span { display:none; }
		}
	}

	/* ---- Điện thoại: cây thước nằm ngang ngay dưới thanh trên ---- */
	.flat { position:relative; z-index:1; flex:none; height:14px; background:var(--surface); }
	.flat::before { content:''; position:absolute; left:0; right:0; top:7px; border-top:1px solid var(--border-strong); }
	.flat i { position:absolute; top:7px; width:1px; height:6px; background:var(--border-strong); }
	.flat i.done { background:var(--text); }
	.flat .walked { position:absolute; left:0; top:5.5px; height:2px; background:var(--text); transition:width .5s var(--ease); }
	.flat .here { position:absolute; top:7.5px; width:9px; height:9px; margin:-4.5px 0 0 -4.5px; border-radius:50%; background:var(--fire); box-shadow:0 0 0 1.5px var(--surface); transition:left .5s var(--ease); }

	@media (prefers-reduced-motion:reduce) {
		.here.playing::after { animation:none; }
		.tip { translate:0 -50%; }
	}
</style>
