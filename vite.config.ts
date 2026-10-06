import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

export default defineConfig({
	// MapLibre (~290 kB gzip) được tải động, tách riêng khỏi phần còn lại.
	build: { chunkSizeWarningLimit: 1200 },
	worker: { format: 'es' },
	plugins: [
		sveltekit({
			// Toàn bộ site là file tĩnh: mỗi sách được prerender thành một trang HTML.
			adapter: adapter({ precompress: true })
		})
	]
});
