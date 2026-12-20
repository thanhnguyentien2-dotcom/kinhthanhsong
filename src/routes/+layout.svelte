<script lang="ts">
	// Font tự host; unicode-range giúp trình duyệt chỉ tải phần chữ cần (Latin + tiếng Việt).
	import '@fontsource-variable/literata/opsz.css';
	import '@fontsource-variable/literata/opsz-italic.css';
	import '@fontsource/be-vietnam-pro/400.css';
	import '@fontsource/be-vietnam-pro/500.css';
	import '@fontsource/be-vietnam-pro/600.css';
	import '@fontsource/be-vietnam-pro/700.css';
	import '../app.css';
	import { onMount } from 'svelte';
	import { settings } from '#lib/app/settings.svelte.ts';
	import PwaStatus from '#lib/app/PwaStatus.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	let { children } = $props();
	onMount(() => settings.init());
</script>

<a class="skip" href="#main">{t('skipToContent')}</a>
{@render children()}
<PwaStatus />

<style>
	/* Liên kết bỏ qua thanh trên: chỉ hiện khi nhận focus từ bàn phím. Mỗi trang đặt id="main" cho vùng nội dung. */
	.skip { position:fixed; z-index:100; left:12px; top:8px; padding:10px 16px; border-radius:3px; background:var(--text); color:var(--surface); font:600 0.875rem/1.4 var(--font-ui); text-decoration:none; translate:0 -200%; transition:translate 0.15s var(--ease); }
	.skip:focus-visible { translate:0 0; outline:2px solid var(--text); outline-offset:2px; }
</style>
