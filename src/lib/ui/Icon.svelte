<script lang="ts" module>
	/** Bộ icon nét 24×24, viết tay cho gọn; thêm icon mới bằng một dòng path. */
	const PATHS = {
		'chevron-left': 'M15 6l-6 6 6 6',
		'chevron-right': 'M9 6l6 6-6 6',
		'chevron-down': 'M6 9l6 6 6-6',
		'chevron-up': 'M6 15l6-6 6 6',
		'arrow-right': 'M5 12h14M13 6l6 6-6 6',
		play: 'M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z',
		pause: 'M8 5v14M16 5v14',
		'skip-back': 'M18 6l-8 6 8 6zM6 6v12',
		'skip-forward': 'M6 6l8 6-8 6zM18 6v12',
		search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
		sidebar: 'M4 5h16v14H4zM9.5 5v14',
		list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
		settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5',
		text: 'M4 19L9.5 5h1L16 19M6.2 14h7.6M17 19l2.5-6.5h.5L22.5 19M18 17h4',
		sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4',
		moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
		monitor: 'M3.5 5h17v11h-17zM8 20h8M12 16v4',
		x: 'M6 6l12 12M18 6L6 18',
		book: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
		'book-open': 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13',
		image: 'M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9.5h.01',
		map: 'M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5zM9 4.5v13M15 6.5v13',
		layers: 'M12 4l8.5 4.5L12 13 3.5 8.5zM3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5',
		pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
		user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20a7.5 7.5 0 0 1 15 0',
		users: 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 19.5a6.5 6.5 0 0 1 13 0M16 5.3a3.5 3.5 0 0 1 0 6.4M18.5 14a6.5 6.5 0 0 1 3 5.5',
		check: 'M5 12.5l4.5 4.5L19 7.5',
		copy: 'M9 9h10v11H9zM5 15V4h10',
		share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v7.5h14V12',
		highlight: 'M14.5 4.5l5 5L10 19H5v-5zM12 7l5 5M4 21h16',
		sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z',
		flame: 'M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.3-5.4 3.6-7.6.3 1.6 1.2 2.7 2.3 3.2C11 7.7 12.4 5 15 3c-.3 2.8.6 4.6 2 6.3 1 1.3 1.5 2.9 1.5 5.1 0 3.9-2.6 6.6-6.5 6.6z',
		route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9.5A3.5 3.5 0 0 1 9.5 6H16M18 9v5.5a3.5 3.5 0 0 1-3.5 3.5H8',
		home: 'M4 10.5L12 4l8 6.5V20h-5.5v-6h-5v6H4z',
		info: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 11v5.5M12 7.8h.01',
		minus: 'M6 12h12',
		plus: 'M12 6v12M6 12h12',
		gauge: 'M5 18a8.5 8.5 0 1 1 14 0M12 13l3.5-4'
	} as const;
	export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
	let { name, size = 20, stroke = 1.75, fill = false }: { name: IconName; size?: number; stroke?: number; fill?: boolean } = $props();
</script>

<svg
	class="icon"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	aria-hidden="true"
	fill={fill ? 'currentColor' : 'none'}
	stroke="currentColor"
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"><path d={PATHS[name]} /></svg>

<style>
	.icon {
		flex: none;
		display: block;
	}
</style>
