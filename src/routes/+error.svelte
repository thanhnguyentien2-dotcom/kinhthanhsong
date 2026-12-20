<script lang="ts">
	import { page } from '$app/state';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Trang lỗi, cùng ngôn ngữ với trang tựa: số lỗi đặt như số trang, một tấm tranh dán còn bỏ trống
	 * (đường đi đứt giữa chừng), lời nhắn từ máy chủ và lối về kệ sách.
	 */
	const missing = $derived(page.status === 404);
	const title = $derived(missing ? t('errNotFound') : t('errOther'));
</script>

<svelte:head>
	<title>{title} | {t('appName')}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="error">
	<div class="bar"><TopBar /></div>

	<main id="main" tabindex="-1">
		<p class="kicker">{t('errKicker', { s: page.status })}</p>
		<h1>{title}</h1>
		<span class="orn" aria-hidden="true"></span>

		<div class="plate" aria-hidden="true">
			<svg viewBox="0 0 320 180" fill="none" stroke-linecap="round" stroke-linejoin="round">
				<path class="walked" d="M22 138c26-34 44-8 66-30s18-46 48-40" />
				<path class="lost" d="M136 68c22-4 30 22 52 18s28-30 50-24" />
				<circle class="stop" cx="136" cy="68" r="5" />
				<circle class="start" cx="22" cy="138" r="3.5" />
				<path class="mark" d="M254 50l14 14M268 50l-14 14" />
				<text x="286" y="150" text-anchor="end">{page.status}</text>
			</svg>
		</div>

		<p class="lede">{missing ? t('errNotFoundBody') : t('errOtherBody')}</p>
		{#if page.error?.message}
			<p class="msg">{page.error.message}</p>
		{/if}

		<div class="ctas">
			<a class="ink" href="/"><Icon name="chevron-left" size={18} />{t('backShelf')}</a>
			{#if !missing}
				<button type="button" class="quiet" onclick={() => location.reload()}>{t('reloadNow')}</button>
			{/if}
		</div>
	</main>
</div>

<style>
	.error { display:flex; flex-direction:column; min-height:100dvh; background:var(--surface); }
	.bar { flex:none; border-bottom:1px solid var(--border); }
	main { display:flex; flex-direction:column; align-items:center; justify-content:center; flex:1; max-width:44rem; width:100%; margin:0 auto; padding:clamp(2rem,7vh,5rem) clamp(1.125rem,4vw,2.5rem) calc(clamp(2.5rem,8vh,5rem) + env(safe-area-inset-bottom,0px)); outline:none; text-align:center; }
	.kicker { margin:0; font:600 0.75rem/1.5 var(--font-ui); letter-spacing:0.2em; text-transform:uppercase; color:var(--rubric); }
	h1 { margin:0.875rem 0 0; font:700 clamp(2rem,5.6vw,3.5rem)/1.12 var(--font-serif); letter-spacing:-0.025em; text-wrap:balance; }
	.orn { display:block; width:9px; height:9px; margin:clamp(1.25rem,3.4vh,2rem) auto; background:var(--rubric); rotate:45deg; box-shadow:22px -22px 0 -2.5px var(--border-strong), -22px 22px 0 -2.5px var(--border-strong); }

	/* Tấm tranh dán còn trống: đoạn đường đã đi (mực), đoạn chưa ai vẽ (nét đứt), dấu gạch chéo ở chỗ lẽ ra là đích. */
	.plate { position:relative; width:min(100%,20rem); margin:0.5rem 0 clamp(1.5rem,4vh,2.25rem); aspect-ratio:16 / 9; border:1px solid var(--border-strong); border-radius:2px; background-color:var(--paper); background-image:radial-gradient(circle,var(--paper-dot) 1px,transparent 1.3px); background-size:18px 18px; box-shadow:0 0 0 7px var(--surface), 0 0 0 8px var(--border), 0 14px 26px -12px rgb(60 40 15 / 0.45); rotate:-1.2deg; }
	.plate::before { content:''; position:absolute; left:50%; top:-9px; width:74px; height:22px; margin-left:-37px; background:color-mix(in srgb,var(--fire) 26%,var(--surface)); opacity:0.85; rotate:-2deg; box-shadow:0 1px 2px rgb(60 40 15 / 0.2); }
	svg { display:block; width:100%; height:100%; }
	.walked { stroke:var(--sketch-ink); stroke-width:2.25; stroke-dasharray:260; animation:draw 0.9s var(--ease) 0.15s both; }
	.lost { stroke:var(--text-3); stroke-width:1.75; stroke-dasharray:2 7; }
	.start { fill:var(--sketch-ink); }
	.stop { fill:var(--fire); stroke:var(--paper); stroke-width:2.5; }
	.mark { stroke:var(--rubric); stroke-width:2.25; }
	text { fill:var(--text-2); stroke:none; font:italic 500 15px var(--font-serif); letter-spacing:0.04em; }
	@keyframes draw { from { stroke-dashoffset:260; } to { stroke-dashoffset:0; } }

	.lede { max-width:32rem; margin:0; font:italic 400 clamp(1.0625rem,1.6vw,1.1875rem)/1.6 var(--font-serif); color:var(--text-2); text-wrap:balance; }
	.msg { max-width:32rem; margin:1rem 0 0; padding:0.625rem 1rem; border-left:2px solid var(--rubric); font:500 0.875rem/1.5 var(--font-ui); color:var(--text); text-align:left; overflow-wrap:anywhere; }
	.ctas { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0.75rem 1.5rem; margin-top:clamp(1.5rem,4vh,2.25rem); }
	.ink { display:inline-flex; align-items:center; gap:0.5rem; min-height:48px; padding:0 1.5rem 0 1rem; border-radius:3px; background:var(--text); color:var(--surface); font:600 1.0625rem/1.3 var(--font-serif); text-decoration:none; box-shadow:5px 5px 0 var(--rubric); transition:translate 0.2s var(--ease), box-shadow 0.2s var(--ease); }
	.ink:hover { translate:-2px -2px; box-shadow:7px 7px 0 var(--rubric); }
	.ink:active { translate:3px 3px; box-shadow:2px 2px 0 var(--rubric); }
	.quiet { min-height:44px; padding:0 0.5rem; border:0; background:none; color:var(--text-2); font:600 0.8125rem var(--font-ui); letter-spacing:0.12em; text-transform:uppercase; cursor:pointer; }
	.quiet:hover { color:var(--rubric); }
	.ink:focus-visible { outline:2px solid var(--text); outline-offset:9px; }
	.quiet:focus-visible { outline:2px solid var(--text); outline-offset:2px; }

	@media (prefers-reduced-motion:reduce) {
		.walked { animation:none; }
		.ink { transition:none; }
	}
</style>
