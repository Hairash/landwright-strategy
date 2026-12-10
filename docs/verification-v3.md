# V3 verification — 2026-12-10

## Executed checks

Baseline 2.1.2 passed all 95 tests before changes. Final `npm test` passed **130/130** tests, including strict TypeScript compilation, production build and the complete existing regression suite (updated expectations only where V3 deliberately changes rules). The final run took approximately 12.1 seconds.

Focused V3 coverage includes:

- 22 resources, twelve unit types, fixed basic Siege/Workshop recipes, direct resource-cost uses, and no profitable imported-input processing loops.
- 144 seeded map configurations (four sizes × three player counts × six map types × two seeds), deterministic deposits, requested rare counts, terrain compatibility, non-overlap, preserved adjacent extractor sites, reachable specialization opportunities and basic starting resource geometry. Existing map-pattern/bootstrap/landmark checks remain.
- Desert construction; no buildings/terraforming over deposits; swamp entry from full allowance for slow Fighters/Workers/Siege/Sentinels; exclusive basic/rare claims; all six advanced recipes, dependency ordering, pause and starvation.
- New capability/local-recruitment gates, permanent unlocks after demolition; independent Strategic/Specialized licenses; exact expensive imports/sales, five shared Exchange batches/reset; a complete Monument construction on a map without deposits using imported goods and no branch prerequisite checklist.
- Stable Guardian interception/cover/no chaining/no unharmed Fighter counterattack; Trapper statuses; Apothecary organic immunity/healing/disable gap/paused work; Sentinel deployment and manual fire with fog, mountain, building and friendly blockers; one Ballista reaction per round; Hospital allowance/cost/cap.
- Worker barricade completion/cancellation/terminal movement; intermediate trap entry, single use/status; deployment/disarm permissions and deposit exclusions; passenger status restrictions.
- Bomb delay through the correct owner-turn boundaries; independent bombs after bomber death; disarming; pending save/load; exact cross/edge clipping/diagonal immunity/friendly fire/building damage; separate overlapping damage (16→10→4→destroyed); preservation of unrelated deployables; finishing the whole due batch after HQ loss and deterministic all-HQ draw.
- Full Scout/Watchtower detection, no unfinished-tower detection, stale snapshots and hidden replacements; concealment with terrain fog disabled; Lighthouse water/land difference; hidden placement suppressed in observer playback; secret trap discovery blocks undo even without terrain fog, while known no-fog trap transactions can undo atomically.
- Scout-only capture and territorial win without Fighters/Barracks/Training Grounds; undo of new placement state; old-map migration without regeneration, preserved Monument/ownership progress and zero new stocks; obsolete Fighter capture cancellation; historical paid recruitment refund preserved across new recipe migration.
- Actual DOM handlers for the compact/expandable resource HUD, delayed-bomb confirmation/warning and Sentinel deploy/fire; all nine tutorial solutions and independent resume; portrait Fit/resize, per-player camera restore, hot-seat privacy, sequential observer-specific bot playback, long-press suppression and offline cache harness.
- Sequential explosion playback retains individual six-damage steps and does not show later blast damage prematurely. Simulation clocks/HP changes are entirely engine-controlled.

## Headless bots

`node scripts/simulate-v3.mjs` ran six fog-enabled bot games with normal starting resources and bounded shared-command action budgets. **3,210 commands** completed without crashes or invalid states. Largest observed whole bot-turn computation was approximately **344 ms** in this run. Full stocks, production, exploration, known deposits, buildings, strategy choices, unlock timings and action totals are in `simulation-v3.json`.

| Pattern | Map | Players | Cap (rounds) | Result | Specialists recruited |
|---|---:|---:|---:|---|---|
| continental | 12×12 | 2 | 80 | Territorial victory at round 43 | apothecary, trapper |
| archipelago | 12×12 | 2 | 80 | Capped; no victory yet at round 81 | none within cap |
| lakes | 16×16 | 2 | 60 | Capped; no victory yet at round 61 | none within cap |
| river | 16×16 | 3 | 60 | Capped; no victory yet at round 61 | none within cap |
| sea | 24×24 | 4 | 40 | Capped; no victory yet at round 41 | bombardier, trapper |
| highlands | 32×32 | 2 | 40 | Capped; no victory yet at round 41 | bombardier |

The Continental run achieved territorial victory on round 43. Other runs were capped at 40–80 rounds without victory. The Sea run placed eleven timed bombs. Transport use, rare extraction, advanced production, unlocks and specialist recruitment occurred in the logs. Targeted command fixtures separately exercise every specialist, Scout-only territorial victory and imported-goods Monument construction; those fixtures are not claims of autonomous bot success for every branch.

These observations show that the engine/bots remain runnable, but do not establish equal strategic strength. Some AI economies stall or develop slowly, five capped games did not win, and Guardians/Sentinels were demonstrated by focused fixtures rather than naturally recruited in these six runs. Bot profiles are deterministic weighted preferences with modest tactical heuristics, not an optimal search. Expensive missing-goods imports are intentionally slow. No numerical defaults were changed merely to force simulation victories.

## Android package and delivery

Final APK: package `app.verdant.frontiers`, version **3.0.0 (7)**, minimum SDK 24, target SDK 35. Native activity remains portrait with the existing launcher assets, origin and signing identity. No new Android permissions or ABI-specific payloads. Build uses the existing Termux Java/aapt/D8/signing workflow.

`npm run android` verifies APK signature/alignment and prints package metadata. `python scripts/verify-apk.py` compares every bundled web asset byte-for-byte against `dist` and checks DEX/launcher resources. The update signing certificate is compared with the previously delivered APK before delivery. The PWA archive and `SHA256SUMS` are refreshed from the final production build, and the complete copied project is hash-compared against the private workspace.

## Limits and documented choices

No physical Android device/browser or emulator UI automation session was available. Happy DOM uses a mocked Canvas; physical touch readability, pixel layout, native orientation/lifecycle/document picker and animation smoothness remain untested on the phone. No APK was installed during development and no live user campaign was modified.

The brief assumes landscape/Fit baseline. Explicit existing user preferences are preserved instead: portrait-only Android activity and per-player saved camera restoration. Weighted map feasibility is a bounded practical proxy for Scout/ship/bridge access, not an exhaustive transport planning proof. See `rules-v3.md` and `balance-v3.md` for exact behavior, defaults, old-save backups and compatibility handling. Earlier verification/simulation files describe their historical releases.
