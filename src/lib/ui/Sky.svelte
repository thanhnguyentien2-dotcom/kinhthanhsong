<script lang="ts">
	/** Bầu trời nền: ngày có mặt trời và mây trôi, đêm có trăng và sao (theo giao diện sáng/tối). */
	let { quiet = false }: { quiet?: boolean } = $props();
	const stars = Array.from({ length: 26 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 62, s: 2 + (i % 3), d: (i % 7) * 0.6 }));
</script>

<div class="sky" class:quiet aria-hidden="true">
	<div class="stars">{#each stars as s, i (i)}<i style:left="{s.x}%" style:top="{s.y}%" style:width="{s.s}px" style:height="{s.s}px" style:animation-delay="{s.d}s"></i>{/each}</div>
	{#if !quiet}<div class="orb"></div>{/if}
	<div class="cloud c1"></div>
	<div class="cloud c2"></div>
	{#if !quiet}<div class="cloud c3"></div><div class="cloud c4"></div>{/if}
</div>

<style>
	.sky { position:absolute; inset:0; overflow:hidden; pointer-events:none; background:linear-gradient(var(--sky-top) 0%, var(--sky-mid) 52%, var(--sky-low) 100%); }
	.orb { position:absolute; top:clamp(70px,11vh,120px); right:clamp(24px,9vw,150px); width:clamp(84px,11vw,150px); aspect-ratio:1; border-radius:50%; background:var(--orb); box-shadow:0 0 0 14px var(--orb-halo), 0 0 0 34px var(--orb-halo), 0 0 90px 20px var(--orb-halo); animation:float 7s ease-in-out infinite; }
	.stars { position:absolute; inset:0; opacity:var(--star-o); }
	.stars i { position:absolute; border-radius:50%; background:#fff; animation:twinkle 3.4s ease-in-out infinite; }
	.cloud { position:absolute; width:190px; height:56px; border-radius:999px; background:var(--cloud); opacity:var(--cloud-o); animation:drift 60s linear infinite; }
	.cloud::before, .cloud::after { content:''; position:absolute; border-radius:50%; background:inherit; }
	.cloud::before { width:84px; height:84px; left:28px; top:-42px; }
	.cloud::after { width:62px; height:62px; right:32px; top:-26px; }
	.c1 { top:16%; left:-4%; animation-duration:95s; }
	.c2 { top:44%; left:62%; transform:scale(.72); animation-duration:120s; animation-delay:-40s; }
	.c3 { top:8%; left:38%; transform:scale(.56); animation-duration:140s; animation-delay:-80s; }
	.c4 { top:62%; left:12%; transform:scale(.9); animation-duration:110s; animation-delay:-20s; }
	.quiet .cloud { opacity:calc(var(--cloud-o) * .55); }
	@keyframes drift { from { translate:-30vw 0; } to { translate:110vw 0; } }
	@keyframes float { 50% { translate:0 -8px; } }
	@keyframes twinkle { 50% { opacity:.25; } }
	@media (prefers-reduced-motion:reduce) { .cloud, .orb, .stars i { animation:none; } }
</style>
