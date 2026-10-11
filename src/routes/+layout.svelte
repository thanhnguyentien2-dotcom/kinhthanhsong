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

	let { children } = $props();
	onMount(() => settings.init());
</script>

{@render children()}
<PwaStatus />
