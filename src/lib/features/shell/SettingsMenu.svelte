<script lang="ts">
	import { settings, READING_SIZES, type ThemePref, type ReadingFont, type Locale } from '#lib/app/settings.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Popover from '#lib/ui/Popover.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';

	/** Tùy chọn hiển thị: ngôn ngữ, giao diện sáng/tối, cỡ chữ đọc, kiểu chữ đọc. */
	const locales: { value: Locale; label: string }[] = [
		{ value: 'vi', label: 'Tiếng Việt' },
		{ value: 'en', label: 'English' }
	];
	const themes = $derived<{ value: ThemePref; label: string; icon: 'sun' | 'moon' | 'monitor' }[]>([
		{ value: 'light', label: t('light'), icon: 'sun' },
		{ value: 'dark', label: t('dark'), icon: 'moon' },
		{ value: 'system', label: t('auto'), icon: 'monitor' }
	]);
	const fonts = $derived<{ value: ReadingFont; label: string }[]>([
		{ value: 'serif', label: t('serif') },
		{ value: 'sans', label: t('sans') }
	]);
</script>

<Popover align="end" width={300}>
	{#snippet trigger({ open, toggle, id })}
		<IconButton icon="text" label={t('display')} aria-expanded={open} aria-controls={id} aria-haspopup="true" pressed={open} onclick={toggle} />
	{/snippet}
	{#snippet children()}
		<div class="menu">
			<section>
				<h3>{t('language')}</h3>
				<Segmented label={t('language')} options={locales} value={settings.locale} onchange={(v) => settings.setLocale(v)} size="sm" full />
			</section>
			<section>
				<h3>{t('theme')}</h3>
				<Segmented label={t('theme')} options={themes} value={settings.theme} onchange={(v) => settings.setTheme(v)} size="sm" full />
			</section>
			<section>
				<h3>{t('textSize')}</h3>
				<div class="size">
					<IconButton icon="minus" label={t('smaller')} size="sm" variant="soft" disabled={settings.readingSize === 0} onclick={() => settings.setReadingSize(settings.readingSize - 1)} />
					<div class="dots" aria-hidden="true">
						{#each Array(READING_SIZES) as _, i (i)}
							<span class:on={i <= settings.readingSize}></span>
						{/each}
					</div>
					<IconButton icon="plus" label={t('larger')} size="sm" variant="soft" disabled={settings.readingSize === READING_SIZES - 1} onclick={() => settings.setReadingSize(settings.readingSize + 1)} />
				</div>
				<p class="sample" aria-hidden="true">{t('sample')}</p>
			</section>
			<section>
				<h3>{t('typeface')}</h3>
				<Segmented label={t('typeface')} options={fonts} value={settings.readingFont} onchange={(v) => settings.setReadingFont(v)} size="sm" full />
			</section>
		</div>
	{/snippet}
</Popover>

<style>
	.menu {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0.625rem;
	}
	h3 {
		margin: 0 0 0.5rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
	}
	.size {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.dots {
		display: flex;
		flex: 1;
		gap: 4px;
	}
	.dots span {
		flex: 1;
		height: 6px;
		border-radius: 999px;
		background: var(--surface-3);
		transition: background-color 0.15s;
	}
	.dots span.on {
		background: var(--accent);
	}
	.sample {
		margin: 0.625rem 0 0;
		padding: 0.625rem 0.75rem;
		border-radius: var(--radius);
		background: var(--surface-2);
		font: 400 var(--reading-size) / 1.55 var(--font-reading);
		color: var(--text);
	}
</style>
