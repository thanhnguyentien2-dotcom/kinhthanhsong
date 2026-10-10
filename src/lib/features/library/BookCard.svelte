<script lang="ts">
	import Sketch from '#lib/scene/Sketch.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import type { Scene } from '#lib/content/schema.ts';

	/** Thẻ một sách đã có nội dung: ảnh bìa là cảnh vẽ phác, kèm tiến độ đọc nếu đã đọc dở. */
	let {
		id,
		name,
		intro,
		events,
		journey,
		cover,
		progress = null
	}: {
		id: string;
		name: string;
		intro: string;
		events: number;
		journey: boolean;
		cover: { id: string; scene: Scene } | null;
		/** 0..1, null = chưa đọc. */
		progress?: number | null;
	} = $props();
</script>

<a class="card" href="/{id}">
	<div class="cover">
		{#if cover}<Sketch scene={cover.scene} id={cover.id} boilFps={0} />{/if}
		<span class="badge"><Icon name="sparkle" size={13} />{t('nEvents', { n: events })}</span>
	</div>
	<div class="body">
		<h3>{bookName(id, name)}</h3>
		<p>{intro}</p>
		<div class="meta">
			{#if journey}<span class="tag"><Icon name="route" size={14} />{t('journey')}</span>{/if}
			<span class="tag"><Icon name="image" size={14} />{t('scene')}</span>
		</div>
		{#if progress !== null}
			<div class="progress">
				<span class="track"><span style:width="{Math.round(progress * 100)}%"></span></span>
				<span class="pct">{t('progress', { p: Math.round(progress * 100) })}</span>
			</div>
		{/if}
		<span class="cta">{progress !== null ? t('continue') : t('open')}<Icon name="arrow-right" size={16} /></span>
	</div>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-xl);
		background: var(--surface);
		box-shadow: var(--shadow-sm);
		color: inherit;
		text-decoration: none;
		transition:
			transform 0.25s var(--ease),
			box-shadow 0.25s var(--ease),
			border-color 0.25s;
	}
	.card:hover {
		transform: translateY(-3px);
		border-color: var(--border-strong);
		box-shadow: var(--shadow-lg);
	}
	.cover {
		position: relative;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		background-color: var(--paper);
		background-image: radial-gradient(circle, var(--paper-dot) 1px, transparent 1.3px);
		background-size: 18px 18px;
	}
	.badge {
		position: absolute;
		top: 12px;
		left: 12px;
		display: inline-flex;
		align-items: center;
		gap: 0.3125rem;
		padding: 0.3125rem 0.625rem;
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 90%, transparent);
		backdrop-filter: blur(6px);
		box-shadow: var(--shadow-sm);
		font: 600 0.75rem/1 var(--font-ui);
		color: var(--text);
	}
	.badge :global(.icon) {
		color: var(--fire);
	}
	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: 1.25rem 1.375rem 1.25rem;
	}
	h3 {
		margin: 0;
		font: 650 1.375rem/1.2 var(--font-serif);
		letter-spacing: -0.01em;
	}
	p {
		margin: 0.375rem 0 1rem;
		font: 400 0.9375rem/1.55 var(--font-ui);
		color: var(--text-2);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin-bottom: 1rem;
	}
	.tag {
		display: inline-flex;
		align-items: center;
		gap: 0.3125rem;
		padding: 0.25rem 0.625rem;
		border-radius: 999px;
		background: var(--surface-2);
		font: 500 0.75rem/1.3 var(--font-ui);
		color: var(--text-2);
	}
	.progress {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		margin-bottom: 1rem;
	}
	.track {
		flex: 1;
		height: 6px;
		overflow: hidden;
		border-radius: 999px;
		background: var(--surface-3);
	}
	.track span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--accent);
	}
	.pct {
		font: 500 0.75rem/1 var(--font-ui);
		color: var(--text-3);
		font-variant-numeric: tabular-nums;
	}
	.cta {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		margin-top: auto;
		font: 600 0.875rem/1 var(--font-ui);
		color: var(--accent-text);
	}
	.cta :global(.icon) {
		transition: transform 0.2s var(--ease);
	}
	.card:hover .cta :global(.icon) {
		transform: translateX(3px);
	}
</style>
