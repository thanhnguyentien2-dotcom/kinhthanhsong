<script lang="ts">
	import Model3D from '#lib/scene3d/Model3D.svelte';
	import { MODELS, MODEL_IDS, type ModelId } from '#lib/scene3d/anchors.ts';

	let id = $state<ModelId>('tabernacle');
	let az = $state(30);
	let el = $state(38);
	let dist = $state(110);
	let tx = $state(0);
	let ty = $state(2);
	let tz = $state(0);
	let explode = $state(0);
	let hide = $state<string[]>([]);
	let tagged = $state<string[]>([]);

	const def = MODELS;
	const anchors = $derived<readonly string[]>(def[id].anchors);
	const groups = $derived<readonly string[]>(def[id].groups);
	const view = $derived({ az, el, dist, target: [tx, ty, tz] as [number, number, number] });
	const tags = $derived(tagged.map((a, i) => ({ anchor: a, text: a, dx: 36, dy: -30 - (i % 3) * 8 })));
	const json = $derived(
		JSON.stringify({ id, view: { az, el, dist, target: [tx, ty, tz] }, hide, explode, tags: tagged.map((a) => ({ anchor: a, text: a })) }, null, 1)
	);

	const PRESETS: Record<ModelId, { az: number; el: number; dist: number; t: [number, number, number] }> = {
		tabernacle: { az: 30, el: 38, dist: 110, t: [0, 2, 0] },
		ephod: { az: 18, el: 12, dist: 11, t: [0, 1.7, 0] },
		ark: { az: 28, el: 24, dist: 9, t: [0, 1, 0] },
		altar: { az: 30, el: 28, dist: 15, t: [0, 1.6, 0] }
	};
	function pick(m: ModelId) {
		id = m;
		const p = PRESETS[m];
		[az, el, dist] = [p.az, p.el, p.dist];
		[tx, ty, tz] = p.t;
		hide = [];
		tagged = [];
		explode = 0;
	}
	import { onMount } from 'svelte';
	// Mở nhanh một góc nhìn: /models?m=tabernacle&az=70&el=35&dist=45&t=0,3,-24&hide=roof,wall-near&tags=ark,menorah&explode=1
	onMount(() => {
		const q = new URLSearchParams(location.search);
		const m = q.get('m') as ModelId | null;
		if (m && MODEL_IDS.includes(m)) pick(m);
		const n = (k: string, f: (v: number) => void) => q.has(k) && !Number.isNaN(+q.get(k)!) && f(+q.get(k)!);
		n('az', (v) => (az = v));
		n('el', (v) => (el = v));
		n('dist', (v) => (dist = v));
		n('explode', (v) => (explode = v));
		const t = q.get('t')?.split(',').map(Number);
		if (t?.length === 3 && t.every((x) => !Number.isNaN(x))) [tx, ty, tz] = t;
		if (q.get('hide')) hide = q.get('hide')!.split(',');
		if (q.get('tags')) tagged = q.get('tags')!.split(',');
	});
	const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
</script>

<svelte:head>
	<title>Mô hình 3D | dev</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" tabindex="-1">
	<div class="stage"><Model3D model={id} {view} {hide} {explode} {tags} label="Xem trước mô hình {id}" /></div>
	<aside>
		<h1>Mô hình 3D</h1>
		<div class="row">
			{#each MODEL_IDS as m (m)}
				<button class:on={m === id} onclick={() => pick(m)}>{m}</button>
			{/each}
		</div>
		<label>Xoay ngang <input type="range" min="-180" max="180" bind:value={az} /> <output>{az}°</output></label>
		<label>Độ cao <input type="range" min="4" max="86" bind:value={el} /> <output>{el}°</output></label>
		<label>Khoảng cách <input type="range" min="3" max="200" step="0.5" bind:value={dist} /> <output>{dist}</output></label>
		<label>Điểm nhìn x <input type="range" min="-60" max="60" step="0.5" bind:value={tx} /> <output>{tx}</output></label>
		<label>Điểm nhìn y <input type="range" min="-5" max="15" step="0.1" bind:value={ty} /> <output>{ty}</output></label>
		<label>Điểm nhìn z <input type="range" min="-60" max="60" step="0.5" bind:value={tz} /> <output>{tz}</output></label>
		{#if id === 'ark'}<label>Tách ra <input type="range" min="0" max="1" step="0.01" bind:value={explode} /></label>{/if}
		{#if groups.length}
			<p class="h">Ẩn nhóm</p>
			<div class="row">
				{#each groups as g (g)}<button class:on={hide.includes(g)} onclick={() => (hide = toggle(hide, g))}>{g}</button>{/each}
			</div>
		{/if}
		<p class="h">Gắn nhãn</p>
		<div class="row">
			{#each anchors as a (a)}<button class:on={tagged.includes(a)} onclick={() => (tagged = toggle(tagged, a))}>{a}</button>{/each}
		</div>
		<p class="h">JSON cho explain.json</p>
		<textarea readonly rows="14" value={json}></textarea>
	</aside>
</main>

<style>
	/* Trang xem thử cho người phát triển: cùng giấy mực với ứng dụng để thấy mô hình đúng như khi nằm trong sách. */
	main {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		height: 100%;
		background: var(--surface);
		color: var(--text);
		font: 0.8125rem/1.4 var(--font-ui);
	}
	.stage {
		position: relative;
		min-height: 0;
	}
	aside {
		overflow-y: auto;
		padding: 1rem;
		border-left: 1px solid var(--border);
		background: var(--surface-2);
	}
	h1 {
		margin: 0 0 0.625rem;
		font: 700 1.25rem/1.2 var(--font-serif);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		margin-bottom: 0.5rem;
	}
	button {
		min-height: 28px;
		padding: 0.25rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	button:hover {
		border-color: var(--text);
	}
	button.on {
		background: var(--text);
		border-color: var(--text);
		color: var(--surface);
	}
	label {
		display: grid;
		grid-template-columns: 92px 1fr 48px;
		gap: 6px;
		align-items: center;
		color: var(--text-2);
	}
	input[type='range'] {
		accent-color: var(--text);
	}
	.h {
		margin: 0.875rem 0 0.375rem;
		font: 600 0.6875rem/1.4 var(--font-ui);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	textarea {
		width: 100%;
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		color: var(--text);
		font: 0.6875rem/1.35 ui-monospace, monospace;
	}
	@media (max-width: 760px) {
		main {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
		}
		aside {
			border-left: 0;
			border-top: 1px solid var(--border);
		}
	}
</style>
