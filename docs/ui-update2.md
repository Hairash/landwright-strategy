# Supplied icon-first UI pack — 4.0.5

Source: `temp/ui-update2/CODEX-PROMPT.md`, `ui-icons.json`, `ui-tokens.css`, and the extracted sibling `temp/icons/` directory. The authoritative prompt is retained in `art/ui-update2/specification.md`.

The 134 original PNGs are installed under `assets/ui/landwright/icons/`. The supplied manifest remains unchanged. `src/ui/ui-assets.ts` resolves namespaces by exact runtime IDs and throws with the missing namespace/ID. Explicit command aliases cover boarding, unloading, attacks, specialist actions and worker projects. All 29 skills and nine licenses have individual artwork; Oil and Herbs permits are distinct. Both `c:` and `research:` use the skill glyph; facilities come from `SKILLS[id].facility`.

`ui-icon-geometry.ts`, reproducible with `node scripts/measure-ui-icons.mjs`, measures alpha bounds to center artwork at a consistent optical size. CSS compensates for transparent padding without altering the source PNGs. Toolbar order remains Network, Unlock Map, Skills and Licenses, Settings. Fit, close, disband and all three production modes use supplied glyphs. Locked icons retain their artwork under the brass lock; learned and pending states have separate badges.

Unit portraits, three stats and ability controls occupy one row, with horizontal overflow inside the row. Actions show cost icons and project duration. Building health sits above actual consumed inputs → one owner-colored building portrait → actual forecast outputs. Paused and starved production show no fictional input spending. Build tabs and cards remain icon-first, with costs and inspectable reasons. Normal trays have a 20dvh cap, pinned close/header controls and local scrolling.

Resource details show stock and signed recurring income/expenditure/net. Every rules-defined recurring kind remains visible, including zero contributors, with stable grouped IDs `building:<type>` and `landmark:<type>`. Actual contributions are summed from the shared production forecast. Oil acceleration counts only successful extra batches. Zero rows explain operational buildings, terrain assignments, input stock or landmark capture conditions. Units, buildings and skills that spend the resource appear below a divider with unsigned one-time costs from authoritative data, including locked/unaffordable entries. Those costs never enter recurring totals.

The atlas shows skill/permit → facility, in separate skill and license blocks. Help retains names, effects, prerequisites, costs, duration and current status; permit help names both Market and Commercial Exchange. Existing recruitment, targeting, demolition/disband safeguards, long-press suppression, Escape and Android Back routing remain. Closing inspectors restores focus, and modal refresh retains its original opener.

## Verification

- `npm test`: **286 passed**, zero failures. **37 final APK UI checks passed** (including gesture/cancellation tests). The checks are recorded in `artifacts/ui-update2/apk-ui-tests.log`; the full run is in `release-tests.log`.
- New tests check every manifest path, transparency and colored pixels, byte-identical assets in `dist`, offline precaching, all runtime skill/permit/project mappings and teaching facilities.
- The Ore fixture verifies three Mines produce +10, four Smelters consume −8, Masonry consumes −3, net −1, with an inactive landmark source retained at zero.
- Cost grids are compared against every authoritative building, unit and skill cost across all 13 resources.
- Real UI-handler tests cover Worker ability placement, project glyphs, Toolmaker's three selected modes, a single production portrait, learned/developing/locked atlas states, all 12 late-game unit trays, zero actions, help gestures, targeting, undo, focus and graph navigation.
- Existing asset-hash checks preserve all 1,245 pre-existing gameplay asset files. No gameplay rules, AI or save schema changes.
- `npm run android`, `python scripts/verify-apk.py`, `apksigner verify --print-certs` and `zipalign -c 4` passed. The APK contains the exact final distribution, DEX and launcher resources. Package `app.verdant.frontiers`, version 4.0.5 (24); existing signing certificate SHA-256 `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`.

Run `node scripts/review-ui-update2.mjs` and `REVIEW_WIDTH=320 node scripts/review-ui-update2.mjs` after building for five standalone HTML previews at each of 390×844 and 320×844. They contain the actual app DOM/CSS and real offscreen MapView imagery. Utility icon contact sheets are PNGs.

**Coverage limitation:** this environment has no browser layout engine, attached Android automation or ADB. HTML previews are not screenshots, and do not prove physical touch sizing, safe-area geometry or WebView layout. Five actual Android/mobile-browser screenshots, physical Back and device playtesting remain unexercised. PNG inspection and DOM event tests are reported separately from device verification.
