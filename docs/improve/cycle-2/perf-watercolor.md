# Watercolor scene performance (cycle 2)

Method: production build (`VITE_YVP_APP_KEY= npm run build:compact`), served statically; Chrome via DevTools MCP,
1440x900 @2x, 6x CPU throttle, rAF counter over 3 s after a 1.5 s settle. The browser was shared with other agents,
so single runs are noisy (about +-3 fps, occasional 35-50 ms spikes); numbers below are typical of repeated runs.

## Cause

Every CSS-animated element (`loop-flicker`, `bob`, `pulse`, `drift`...) lives inside the one big `<svg>`. Chrome does not
composite SVG child animations, so each frame repaints the animated element's dirty rect through the whole stack of
filtered washes, multiply/screen blends, paper tooth, deckle. Ablating anything one at a time helped only slightly;
removing the loop animations alone restored 60 fps. The pillar of fire (large flickering fan + glow) was the worst item.

## Fix (src/lib/scene/Sketch.svelte)

Watercolor scenes that have looping items are split into stacked `<svg>` layers with identical viewBox (z-order kept):
- consecutive static items share one `<svg>` with `will-change: transform` (own compositor layer, rastered once);
- each looping item gets its own `<svg>`; the animation now runs on the `<svg>` element (transform/opacity, compositor only),
  with transform-origin computed in px from the item bbox and `--k` = px per scene unit;
- glows (`screen` blend) get their own `<svg>` with element-level `mix-blend-mode: screen`; paper tooth and lamp wash are
  separate `multiply` svgs; deckle frame is its own svg. Shade `multiply` inside washes is plain alpha when layered (alpha <= 0.12).
- scenes without loops, and the sketch style, render exactly as before (single svg).

## Results (Red Sea at 4x/6x; others 6x)

| Scene | Theme | Before | After |
|---|---|---|---|
| Exod/ex-red-sea | light | 43-45 fps, worst 35-52 ms | 60 fps, worst 19 ms |
| Exod/ex-red-sea | dark | 43-45 fps, worst 35-50 ms | 60 fps, worst 19 ms (one run hit 51 fps from a one-off 417 ms stall) |
| Gen/gen-creation | light / dark | 58 / 59 fps, worst 35 | 60 / 60, worst 19 |
| Matt/mt-baptism | light / dark | 60 / 59, worst 19-35 | 60 / 60, worst 19 |
| Lev/lev-ordination | light / dark | 60 / 60, worst 19 | 60 / 60, worst 19 |

Only the Red Sea page reproduced the regression in this environment; the others were already near 60 and stay there.

Screenshots: `shots/P-redsea-{before,after}-{day,night}.png` (day = light theme, night = dark theme). Differences are limited to
animation phase and a slightly different torn-edge sample; the screen-blend glow and multiply tooth were preserved via element-level blending.

## Follow-up: layer memory (Red Sea page, 2x DPR, 6x throttle)

Changes: will-change removed from static svgs (they only need to be separate elements); only looping svgs are promoted
(composited transform/opacity animation); adjacent looping items with the same translate-only loop (bob, drift) share one svg;
each looping svg is cropped to its item's bbox plus padding (own viewBox, absolutely positioned) instead of full scene size;
looping svgs get `animation: none` (so lose promotion) when the scene is outside the viewport (IntersectionObserver, 200 px margin).

| | svg elements | promoted layers | approx. layer memory (w x h x 4 B x DPR^2) |
|---|---|---|---|
| Before follow-up (2bfc304) | 37 | 37 (static ones via will-change) | about 90 MB |
| After | 33 | 8 (looping only, cropped) | about 6.6 MB |

(The page holds several scenes in the DOM; counts are for the whole page. Estimates are computed from element rects, not from the Layers panel.)
fps after: Red Sea light/dark 60 / 60 / 60, worst frame 19 ms across three runs at 6x throttle.
