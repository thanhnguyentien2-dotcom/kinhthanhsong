import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

/**
 * `vite build --mode compact` (npm run build:compact): bản build ít file cho hosting giới hạn số file.
 * Không sinh file nén sẵn .br/.gz (hosting tự nén); scripts/compact-build.mjs dọn tiếp và kiểm tra giới hạn.
 */
export default defineConfig(({ mode }) => ({
	// MapLibre (~290 kB gzip) được tải động, tách riêng khỏi phần còn lại.
	build: { chunkSizeWarningLimit: 1200 },
	worker: { format: 'es' },
	plugins: [
		sveltekit({
			// Toàn bộ site là file tĩnh: mỗi sách được prerender thành một trang HTML.
			adapter: adapter({ precompress: mode !== 'compact' })
		})
	]
}));
