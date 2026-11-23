<script lang="ts">
	import { tick } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sparrow from '#lib/ui/Sparrow.svelte';

	/**
	 * Dải đường đi: mỗi trạm là một hạt nút trên con đường uốn lượn, Chim Sẻ đậu ở trạm đang đọc
	 * và nhảy sang trạm mới khi người đọc chuyển trạm. Thay cho thanh tab và danh sách dài.
	 */
	let { stops, acts = [], index, onpick, compact = false, label }: {
		stops: { id: string; title: string }[];
		acts?: { title: string; from: number; to: number }[];
		index: number;
		onpick: (i: number) => void;
		compact?: boolean;
		label: string;
	} = $props();

	const step = $derived(compact ? 50 : 60);
	const amp = $derived(compact ? 6 : 9);
	const mid = $derived(compact ? 50 : 60);
	const pad = $derived(compact ? 30 : 40);
	const height = $derived(compact ? 76 : 104);
	const width = $derived(pad * 2 + (stops.length - 1) * step);
	const pt = (i: number) => ({ x: pad + i * step, y: mid + (i % 2 ? amp : -amp) });
	const curve = (to: number) => {
		let d = `M${pt(0).x} ${pt(0).y}`;
		for (let i = 1; i <= to; i++) { const a = pt(i - 1), b = pt(i); d += ` C${a.x + step / 2} ${a.y} ${b.x - step / 2} ${b.y} ${b.x} ${b.y}`; }
		return d;
	};
	const here = $derived(pt(index));
	const bird = $derived(compact ? 30 : 38);

	let scroller: HTMLDivElement;
	let first = true;
	$effect(() => {
		const x = pt(index).x;
		tick().then(() => {
			scroller?.scrollTo({ left: x - scroller.clientWidth / 2, behavior: first ? 'instant' : 'smooth' });
			first = false;
		});
	});
</script>

<div class="trail" class:compact bind:this={scroller} role="navigation" aria-label={label} style:height="{height}px">
	<div class="track" style:width="{width}px" style:height="{height}px">
		<svg {width} {height} aria-hidden="true">
			<path class="road" d={curve(stops.length - 1)} />
			<path class="road-dash" d={curve(stops.length - 1)} />
			{#if index > 0}<path class="walked" d={curve(index)} />{/if}
		</svg>
		{#if !compact}
			{#each acts as a (a.from)}
				<span class="act" style:left="{pt(a.from).x - 14}px" style:max-width="{(a.to - a.from + 1) * step - 10}px">{a.title}</span>
			{/each}
		{/if}
		{#each stops as s, i (s.id)}
			{@const p = pt(i)}
			<button class="bead" class:done={i < index} class:now={i === index} style:left="{p.x}px" style:top="{p.y}px" onclick={() => onpick(i)} title={s.title} aria-label="{i + 1}. {s.title}" aria-current={i === index ? 'step' : undefined}>
				{#if i < index}<Icon name="check" size={compact ? 15 : 17} stroke={3} />{:else}{i + 1}{/if}
			</button>
		{/each}
		<span class="bird" style:left="{here.x - bird / 2}px" style:top="{here.y - (compact ? 19 : 23) - bird + 3}px"><Sparrow size={bird} hop={index} /></span>
	</div>
</div>

<style>
	.trail { position:relative; flex:1; min-width:0; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; overscroll-behavior-x:contain; mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent); }
	.trail::-webkit-scrollbar { display:none; }
	.track { position:relative; }
	svg { position:absolute; inset:0; overflow:visible; }
	path { fill:none; stroke-linecap:round; }
	.road { stroke:var(--outline); stroke-width:17; opacity:.9; }
	.road-dash { stroke:var(--trail); stroke-width:11; }
	.walked { stroke:var(--gold); stroke-width:11; }
	.bead { position:absolute; display:grid; place-items:center; width:38px; height:38px; margin:-19px 0 0 -19px; padding:0; border:3px solid var(--outline); border-radius:50%; background:linear-gradient(#fff,#e9e4fb); color:#3a2f78; font:800 15px/1 var(--f-display); box-shadow:inset 0 -3px 0 rgb(0 0 0 / .12), 0 3px 0 var(--outline); transition:transform .25s var(--spring), width .2s, height .2s, margin .2s; }
	.bead:hover { transform:translateY(-3px) scale(1.1); z-index:2; }
	.bead:active { transform:translateY(2px); box-shadow:0 1px 0 var(--outline); }
	.bead.done { background:linear-gradient(#b8f5a5,#3fcf5a); color:#0d4a17; }
	.bead.now { width:46px; height:46px; margin:-23px 0 0 -23px; background:linear-gradient(#fff27a,var(--gold) 55%,var(--gold-2)); color:#3b2600; font-size:18px; z-index:1; }
	.bird { position:absolute; z-index:3; pointer-events:none; transition:left .5s var(--ease), top .5s var(--ease); }
	.act { position:absolute; bottom:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:800 10.5px/1.3 var(--f-ui); letter-spacing:.07em; text-transform:uppercase; color:var(--on-sky-2); }
	.compact .bead { width:32px; height:32px; margin:-16px 0 0 -16px; border-width:2.5px; font-size:13px; }
	.compact .bead.now { width:38px; height:38px; margin:-19px 0 0 -19px; font-size:15px; }
	.compact .road { stroke-width:14; } .compact .road-dash, .compact .walked { stroke-width:9; }
	@media (prefers-reduced-motion:reduce) { .bird, .bead { transition:none; } }
</style>
