<script lang="ts">
	// Font tự host; unicode-range giúp trình duyệt chỉ tải phần chữ cần (Latin + tiếng Việt).
	import '@fontsource-variable/literata';
	import '@fontsource/be-vietnam-pro/400.css';
	import '@fontsource/be-vietnam-pro/500.css';
	import '@fontsource/be-vietnam-pro/600.css';
	import '@fontsource/be-vietnam-pro/700.css';
	import '../app.css';

	let { children } = $props();
</script>

{@render children()}
