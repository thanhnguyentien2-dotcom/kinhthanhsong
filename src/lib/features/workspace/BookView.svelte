<script lang="ts">
	import { goto } from '$app/navigation';
	import Workspace from './Workspace.svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { LibraryBook } from '#lib/features/search/search.ts';

	/** Trang một sách trong ứng dụng: ghi trạng thái lên địa chỉ mà không tải lại trang. */
	let { bundle, text, library, event }: { bundle: BookBundle; text: string[][]; library: LibraryBook[]; event?: string } = $props();
</script>

{#key bundle.meta.id}
	<Workspace
		{bundle}
		{text}
		{library}
		initialEvent={event}
		syncUrl={(url) => goto(url, { state: {}, shallow: true, replace: true })}
		pushUrl={(url) => goto(url, { state: {}, shallow: true, reset: false })}
		navigate={(url) => goto(url)}
	/>
{/key}
