# Compact mobile UI — Landwright 4.0.4 (23)

Implemented the approved interface plan in `art/ui-compact/specification.md`. The two supplied reference images are archived alongside it as `reference-ui-kit.png` and `reference-panels.png`. They guide the shell only. All 1,245 existing files under `assets/` remain byte-identical; their baseline hashes are recorded in `art/ui-compact/gameplay-sha256.json`. No rules, bots, saves, prices, skills or gameplay sprites changed.

## Interface

- The four global controls have fixed DOM/visual order: Resource chain, Tech chain, Skills and licenses, Settings. `chrome.ts` supplies a coherent set of local SVG utility icons, including a gear, frame-corner Fit and X Close. These do not replace catalog artwork. Major overlays and the context/graph panels have top-right X controls; closing the settings menu resumes play, while close/back callbacks retain their original meaning.
- The 13-resource HUD uses seven columns across two rows. The bottom context tray is capped at 22dvh on typical portrait screens, with scrolling for larger build rosters and a short-screen allowance. Headers stay available while scrolling. The bottom command bar and floating fit control stay functional.
- Unit headers put HP, movement and actions in matching compact tokens next to the existing portrait. Ability buttons show icons and availability badges. Action slots show icons, costs, selection/lock state, and accessible names. Detailed action labels, durations, reasons and summaries remain available through help/screen readers, rather than taking visible layout space. Actions retain their original callbacks and action-then-cell targeting.
- Building headers show the existing portrait/name, HP and close control. Production uses terrain/input icons → current building sprite → actual forecast output. Required inputs remain inspectable when starved; output is zero/muted. Actual consumed inputs, missing stock, mode and batches are in the tooltip. Enemy production remains unknown. Facilities with no production do not gain fictional recipes.
- Build categories are icon-only tabs. Cards show the existing building image, resource-cost badges and existing prerequisite/crossed-Gold states. Holding a card explains its name, function, construction cost and requirements. Disabled controls retain their enabled help wrappers.
- Resource detail now contains only actual recurring income/expenditure and one equation (`+income −expenditure = net`). Source rows use real building/landmark icons. Paused/failed batches do not spend stock; partial acceleration counts only the completed batches and actual extra Oil. Trades, recruitment, construction, research and manual actions are excluded. The full Resource chain remains separately accessible from the global toolbar or the small chain utility in resource detail.
- The skills/licenses atlas uses teaching building → arrow → skill/permit, in compact three-column tiles (two on narrow screens). All 29 skills and nine licenses remain accessible, with learned/developing/locked states. Tooltips contain effects, costs, teaching location and prerequisites. The atlas refreshes from current game state.

`src/ui/chrome.ts` centralizes utility vectors and compact slot decoration; other compact components share CSS tokens for panel frames, stat tokens, costs, categories and icon slots. Existing game icons come through the unchanged catalog and graph-icon helpers. No raster UI generation or external runtime assets are used.

## Verification and review

**281 automated tests passed** in the full suite. All **25 focused UI checks passed again** after final icon/close refinements. `npm run android` passed signing/alignment checks; `python scripts/verify-apk.py` confirmed final packaged web assets match the distribution, with DEX/launcher resources present. The signing certificate is unchanged. The new command/UI tests check fixed toolbar order, correct utility icons, compact token grouping, accessible icon-only actions/categories, atlas ordering/coverage, working descriptions and close callbacks. Resource-ledger tests compare all 13 net values against `productionPlan`, including pauses, starvation, landmarks and optional acceleration. The existing tutorials, targeted actions, saves, graph interactions, fog-safe inspections and v5 art tests remain in the full suite.

`node scripts/review-compact-ui.mjs` produces self-contained **390 × 844 HTML snapshots** of the actual rendered DOM and production CSS, with board imagery from the actual MapView rendered through offscreen Skia:

- `artifacts/compact-ui/review/unit.html`
- `artifacts/compact-ui/review/building.html`
- `artifacts/compact-ui/review/build.html`
- `artifacts/compact-ui/review/resource.html`
- `artifacts/compact-ui/review/skills.html`
- `artifacts/compact-ui/review/utility-icons.png`

Open the HTML files in a browser to review the static layout. The utility icon sheet was visually inspected. These are **not browser screenshots**: Happy DOM runs real handlers and builds the real markup but has no browser layout engine. Portrait CSS bounds and responsive rules are tested as CSS contracts; physical Android/WebView layout and touch playtesting were unavailable. The signed APK and normal PWA are the interactive deliverables.
