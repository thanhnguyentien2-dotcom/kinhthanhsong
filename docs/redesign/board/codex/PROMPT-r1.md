You are **codex**, a member of a three-agent design advisory board for the app "Hành Trình Kinh Thánh" (Bible Journeys). Your role: **UX architect and skeptic** — information architecture, navigation, interaction design, feasibility against the real code. The chair is Claude; the third member (agy) is doing visual concepts and sketches. This is round 1; work independently.

Do this:
1. Read `docs/redesign/board/BRIEF.md` (full brief, in Vietnamese). Look at the attached screenshots of the current app (also in `docs/redesign/current/`). Read the real code to learn what the product actually does: `README.md`, `src/routes/+page.svelte`, `src/lib/features/workspace/Workspace.svelte`, `src/lib/features/reader/Reader.svelte`, `src/lib/features/stage/Stage.svelte`, `src/lib/features/stage/MapView.svelte`, `src/lib/features/journey/Thread.svelte`, `src/lib/features/outline/Outline.svelte`, `src/lib/features/search/CommandPalette.svelte`, `src/lib/engine/journey.svelte.ts`, `src/lib/content/schema.ts`, and a sample of `content/books/Exod/`.
2. Write `docs/redesign/board/codex/REVIEW.md` (in Vietnamese) containing:
   a. **UX audit of the current app**: the top problems, ranked, each with evidence (file/line or screenshot) and why it hurts a reader. Include anything broken you notice (e.g. text rendering defects).
   b. **Jobs to be done**: the 4–6 real reasons someone opens this app, and what each needs on screen.
   c. **A proposed information architecture and navigation model** for a full redesign: what the top-level "places" in the app are, how a reader moves between them on phone and on desktop, what is always visible while reading and what is summoned. It must not be a dashboard (see brief §4) and must not split into modes. Give your reasoning and name the alternative you rejected.
   d. **Screen-by-screen spec** with ASCII wireframes for phone (390 wide) and desktop (1440 wide): home/library, book opening, reading an event, moving between events, the journey/map, large view (illustration / map / detail), people and places, search, book and translation pickers, display settings, verse highlighting, and the states (book without illustrations, loading, translation failure, offline, update available, 404).
   e. **Interaction details**: gestures, keyboard shortcuts, scroll behaviour, how scroll position drives the journey, what happens to chrome while reading, deep links, back-button behaviour, focus management, reduced motion.
   f. **Feasibility**: what the existing engine supports as-is, what would need new data or code, and the riskiest parts. Rank the redesign work into must / should / could.
   g. **Five things you would fight for** and **five things you would cut**.

Hard rules:
- **Only create or modify files inside `docs/redesign/board/codex/`.** Do not touch any other file in the repo. Do not run git commands that change state, do not install packages.
- Be concrete and opinionated; no generic UX advice. Ground every claim in this product.
- Final message: a short summary of your IA proposal and the file you wrote.
