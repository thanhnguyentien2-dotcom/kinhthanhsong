<script lang="ts">
	/**
	 * Chim Sẻ dẫn đường (Mat 10:29): vẽ bằng SVG theo chất liệu đồ chơi bóng.
	 * `hop` đổi giá trị thì chim nhún một cái (dùng khi sang trạm mới).
	 */
	let { size = 64, flip = false, hop = 0, still = false }: { size?: number; flip?: boolean; hop?: number; still?: boolean } = $props();
	const uid = $props.id();
</script>

{#key hop}
	<svg class="sparrow" class:flip class:still class:hopping={hop > 0} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
		<defs>
			<linearGradient id="{uid}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d59a63" /><stop offset="1" stop-color="#96623a" /></linearGradient>
			<linearGradient id="{uid}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5623a" /><stop offset="1" stop-color="#7a4526" /></linearGradient>
		</defs>
		<g class="body" stroke="#2a1c3d" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
			<path d="M14 40 L3 33 L5 44 L2 50 L16 48 Z" fill="#7a4a2a" />
			<path d="M27 54v6M36 54v6" stroke="#e8891a" stroke-width="2.8" fill="none" />
			<ellipse cx="30" cy="39" rx="19" ry="16.5" fill="url(#{uid}b)" />
			<ellipse cx="34" cy="44" rx="12" ry="9.5" fill="#fff1d6" stroke="none" />
			<path class="wing" d="M12 36c6-7 18-6 21 2-3 8-14 11-21-2z" fill="#7a4a2a" />
			<circle cx="41" cy="24" r="13.5" fill="url(#{uid}b)" />
			<path d="M28.4 19.5a13.5 13.5 0 0 1 25.4-.6c-8 3.6-17.600 3.800-25.400 .6z" fill="url(#{uid}c)" />
			<ellipse cx="43.500" cy="29" rx="7.500" ry="5.600" fill="#fff6e4" stroke="none" />
			<circle cx="42" cy="30" r="2.300" fill="#3a2a2a" stroke="none" />
			<path d="M53 22.500l8.500 3.300-8.500 3.700z" fill="#ffb629" />
		</g>
		<g class="eye"><circle cx="46.500" cy="21.500" r="3.400" fill="#1d1747" /><circle cx="47.600" cy="20.300" r="1.200" fill="#fff" /></g>
		<ellipse cx="36" cy="16.500" rx="5.500" ry="2.600" fill="#fff" opacity=".35" transform="rotate(-24 36 16.5)" />
	</svg>
{/key}

<style>
	.sparrow { display:block; flex:none; overflow:visible; filter:drop-shadow(0 3px 0 rgb(var(--sh-rgb) / .28)); }
	.flip { transform:scaleX(-1); }
	.body { transform-origin:32px 58px; animation:bob 2.6s ease-in-out infinite; }
	.wing { transform-origin:14px 36px; }
	.eye { transform-origin:46.5px 21.5px; animation:blink 4.2s infinite; }
	.hopping .body { animation:hop .55s var(--spring), bob 2.6s ease-in-out .55s infinite; }
	.hopping .wing { animation:flap .18s ease-in-out 3; }
	.still .body, .still .eye { animation:none; }
	@keyframes bob { 0%,100% { transform:translateY(0) rotate(0); } 50% { transform:translateY(-1.5px) rotate(-2deg); } }
	@keyframes hop { 0% { transform:translateY(0) scale(1,1); } 30% { transform:translateY(-12px) scale(.94,1.08); } 70% { transform:translateY(0) scale(1.08,.9); } 100% { transform:translateY(0) scale(1,1); } }
	@keyframes flap { 50% { transform:rotate(-38deg); } }
	@keyframes blink { 0%,94%,100% { transform:scaleY(1); } 97% { transform:scaleY(.1); } }
</style>
