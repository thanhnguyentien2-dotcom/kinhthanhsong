// Bước 2: build trang khám phá Xuất Hành thành MỘT file HTML tự chứa (để publish làm artifact).
// Không có SvelteKit/router; dữ liệu, bản đồ nền, văn bản và worker đều được nhúng.
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
	root: 'demo',
	plugins: [svelte(), viteSingleFile({ removeViteModuleLoader: true })],
	build: {
		outDir: 'dist',
		emptyOutDir: true,
		assetsInlineLimit: 100_000_000,
		chunkSizeWarningLimit: 5000
	}
});
