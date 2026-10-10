<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import Sketch from '#lib/scene/Sketch.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Ở chế độ Đọc: cho biết đang ở sự kiện nào và dẫn về chế độ Câu chuyện.
	 * Màn hình rộng: thẻ bên cạnh văn bản (media = khung tranh/bản đồ). Điện thoại (strip): một dải nhỏ có ảnh thu nhỏ.
	 */
	let {
		bundle,
		journey,
		onstory,
		strip = false,
		media
	}: { bundle: BookBundle; journey: Journey; onstory: () => void; strip?: boolean; media?: Snippet } = $props();

	const event = $derived(bundle.events[journey.index]);
	const scene = $derived(event.scene ? bundle.scenes[event.scene] : undefined);
</script>

{#if strip}
	<button type="button" class="strip" onclick={onstory}>
		<span class="thumb" aria-hidden="true">
			{#if scene && event.scene}{#key event.scene}<Sketch {scene} id={event.scene} boilFps={0} />{/key}{/if}
		</span>
		<span class="text">
			<small>{t('nowReadingN', { i: journey.index + 1, n: bundle.events.length })}</small>
			<strong>{event.title}</strong>
		</span>
		<span class="cta">{t('viewPicture')}</span>
	</button>
{:else}
	<aside class="now" aria-label={t('nowReading')}>
		<div class="card">
			<div class="media">{@render media?.()}</div>
			<div class="body">
				<small>{t('nowReading')}</small>
				<strong>{event.title}</strong>
				<button type="button" onclick={onstory}>{t('viewStory')}</button>
			</div>
		</div>
		<p>{t('readAside')}</p>
	</aside>
{/if}

<style>
	.now {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.card {
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 24px;
		background: var(--surface);
	}
	.media {
		position: relative;
		height: 300px;
		background: var(--paper);
	}
	.media > :global(.stage) {
		position: absolute;
		inset: 0;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 16px 18px 18px;
	}
	small {
		font-size: 0.8125rem;
		color: var(--text-2);
	}
	strong {
		font: 700 1.25rem/1.25 var(--font-serif);
	}
	.body button {
		min-height: 44px;
		margin-top: 8px;
		border: 0;
		border-radius: 12px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font: 600 0.9375rem var(--font-ui);
		cursor: pointer;
	}
	.body button:hover {
		background: color-mix(in srgb, var(--accent) 18%, var(--surface));
	}
	p {
		margin: 0;
		padding: 0 4px;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--text-2);
	}

	.strip {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 8px 12px 8px 8px;
		border: 0;
		border-radius: 16px;
		background: var(--surface-2);
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.thumb {
		position: relative;
		flex: none;
		width: 64px;
		height: 48px;
		overflow: hidden;
		border-radius: 10px;
		background: var(--paper);
	}
	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.text small {
		font-size: 0.75rem;
	}
	.text strong {
		overflow: hidden;
		font: 600 0.9375rem/1.3 var(--font-ui);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.cta {
		flex: none;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--accent-text);
	}
</style>
