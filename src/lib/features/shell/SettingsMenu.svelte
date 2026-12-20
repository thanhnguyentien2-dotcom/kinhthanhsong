<script lang="ts">
	import { settings, READING_SIZES, type ThemePref, type ReadingFont } from '#lib/app/settings.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { LOCALES, LOCALE_NAMES } from '#lib/content/locale.ts';
	import Popover from '#lib/ui/Popover.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';

	/** Tùy chọn hiển thị: ngôn ngữ, giao diện sáng/tối, cỡ chữ đọc, kiểu chữ đọc. */
	const locales = LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] }));
	const themes = $derived<{ value: ThemePref; label: string; icon: 'sun' | 'moon' | 'monitor' }[]>([
		{ value: 'light', label: t('light'), icon: 'sun' },
		{ value: 'dark', label: t('dark'), icon: 'moon' },
		{ value: 'system', label: t('auto'), icon: 'monitor' }
	]);
	// Năm cỡ chữ: mỗi nút là một chữ A lớn dần.
	const sizes = Array.from({ length: READING_SIZES }, (_, i) => i);
	function sizeKey(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		const next = settings.readingSize + d;
		if (!d || next < 0 || next >= READING_SIZES) return;
		e.preventDefault();
		settings.setReadingSize(next);
		(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-size="${next}"]`)?.focus();
	}
	const fonts = $derived<{ value: ReadingFont; label: string }[]>([
		{ value: 'serif', label: t('serif') },
		{ value: 'sans', label: t('sans') }
	]);
</script>

<Popover align="end" width={328}>
	{#snippet trigger({ open, toggle, id })}
		<IconButton icon="text" label={t('display')} aria-expanded={open} aria-controls={id} aria-haspopup="true" pressed={open} onclick={toggle} />
	{/snippet}
	{#snippet children()}
		<div class="menu">
			<p class="head">{t('display')}</p>
			<section>
				<h3>{t('language')}</h3>
				<Segmented label={t('language')} options={locales} value={settings.locale} onchange={(v) => settings.setLocale(v)} size="sm" full />
			</section>
			<section>
				<h3>{t('theme')}</h3>
				<Segmented label={t('theme')} options={themes} value={settings.theme} onchange={(v) => settings.setTheme(v)} size="sm" full />
			</section>
			<section>
				<h3>{t('typeface')}</h3>
				<Segmented label={t('typeface')} options={fonts} value={settings.readingFont} onchange={(v) => settings.setReadingFont(v)} size="sm" full />
			</section>
			<section>
				<h3>{t('textSize')}</h3>
				<div class="sizes" role="radiogroup" aria-label={t('textSize')} tabindex="-1" onkeydown={sizeKey}>
					{#each sizes as i (i)}
						<button
							type="button"
							role="radio"
							data-size={i}
							aria-checked={i === settings.readingSize}
							aria-label="{t('textSize')} {i + 1}/{READING_SIZES}"
							tabindex={i === settings.readingSize ? 0 : -1}
							style:--s={i}
							onclick={() => settings.setReadingSize(i)}>A</button
						>
					{/each}
				</div>
				<p class="sample" aria-hidden="true"><sup>1</sup>{t('sample')}</p>
			</section>
		</div>
	{/snippet}
</Popover>

<style>
	.menu {
		display: flex;
		flex-direction: column;
	}
	.head {
		margin: 0;
		padding: 0.875rem 1rem 0.625rem;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	section {
		padding: 0.875rem 1rem 1rem;
		border-top: 1px solid var(--border);
	}
	h3 {
		margin: 0 0 0.5rem;
		font: 600 0.8125rem/1.4 var(--font-ui);
		color: var(--text-2);
	}
	/* Thang cỡ chữ: năm chữ A lớn dần đứng trên một dòng kẻ; cỡ đang chọn in mực đậm, gạch chân mực. */
	.sizes {
		display: flex;
		align-items: stretch;
		border-bottom: 1px solid var(--border-strong);
	}
	.sizes button {
		position: relative;
		display: flex;
		flex: 1;
		align-items: flex-end;
		justify-content: center;
		min-height: 48px;
		padding: 0 0 0.5rem;
		border: 0;
		background: transparent;
		color: var(--text-2);
		font: 500 calc(0.875rem + var(--s) * 0.1875rem) / 1 var(--font-reading);
		cursor: pointer;
		transition: color 0.15s;
	}
	.sizes button::after {
		content: '';
		position: absolute;
		left: 22%;
		right: 22%;
		bottom: -2px;
		border-top: 3px solid transparent;
		transition: border-color 0.15s;
	}
	.sizes button:hover {
		color: var(--text);
	}
	.sizes button:hover::after {
		border-color: var(--border-strong);
	}
	.sizes button[aria-checked='true'] {
		color: var(--text);
		font-weight: 700;
	}
	.sizes button[aria-checked='true']::after {
		border-color: var(--text);
	}
	.sizes button:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -3px;
	}
	/* Mẫu chữ: đúng kiểu, cỡ và giãn dòng của trang đọc. Nằm cuối bảng nên đổi cỡ không làm các nút phía trên xê dịch. */
	.sample {
		margin: 0.875rem 0 0;
		font: 400 var(--reading-size) / 1.8 var(--font-reading);
		color: var(--text);
		text-wrap: pretty;
	}
	.sample sup {
		margin: 0 0.2em 0 0;
		font: 600 0.6875em var(--font-ui);
		color: var(--rubric);
		vertical-align: 0.45em;
	}
</style>
