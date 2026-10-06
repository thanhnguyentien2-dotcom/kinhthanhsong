// Bước 1 của bản demo: gộp worker MapLibre (kèm module dùng chung) thành một file ES duy nhất,
// để nhúng vào HTML và chạy qua Blob URL.
import { defineConfig } from 'vite';

export default defineConfig({
	build: {
		outDir: 'demo/.cache',
		emptyOutDir: true,
		minify: true,
		lib: {
			entry: 'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
			formats: ['es'],
			fileName: () => 'maplibre-worker.js'
		}
	}
});
