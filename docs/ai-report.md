# Landwright 3.7 AI implementation and evaluation

This update changes bot decisions, configuration and benchmark tools. It does not change action costs, combat damage, movement rules, fog, resource recipes or victory requirements. The frozen comparison bot is the AI from commit `d3c066b`.

## Rules traced in the implementation

- Normal play: `src/ui/app.ts` calls `nextBotCommand` in `src/ai/bot.ts`, then calls the same `execute` used for human actions. The headless benchmark uses that same selection/execution pair. `botTurn` wraps it for other simulations and tests. The historical `config.legacy` turn routine remains for legacy fixtures; current V3 games use the new planner.
- Legal actions: `src/engine/rules.ts` owns `Command`, `execute`, `buildError`, `spawnTiles`, `reachable`, `travelCost`, recruitment, purchases and movement. `src/engine/tactics.ts` owns specialist actions, cover, interception, reactions, bombs and statuses. The AI does not write units, resources, buildings, terrain or victory counters directly.
- Victory: destroying an HQ eliminates that faction; the last surviving HQ wins, even when the military checkbox is off. An operational monument or the configured landmark majority must survive five complete qualifying rounds. Only scouts with the Explorers’ Guild can capture in V3, by remaining on the landmark until their next owner turn. Disabled scouts cannot complete capture. Territorial thresholds come from map size, not a hardcoded bot target.
- Economy: construction and recruitment complete next owner turn. An HQ supplies 2 wood and 1 food. Extraction sources are exclusively assigned in building-ID order, so overlapping farms/weavers and duplicate extractors can yield nothing. Processing runs once per turn, in dependency-stage and building-ID order, and can starve. Recipes and prices are read from `balance.ts` and `economy.ts`. Markets have batch and license restrictions; advanced imports cost 25 gold each. The monument needs every manufactured branch as well as gold.
- Combat: fighters attack adjacent units, siege engines attack buildings within two cells, and warships attack units with cross-shaped friendly fire. Fighter retaliation requires training. Cover, guardians, ballista reactions, immobilization, deployment and delayed bombs can change the result of a sequence. Transports use boarding/unloading commands; passengers cannot act immediately after unloading.
- Fog: `vision.ts` supplies current sightings, remembered terrain/buildings/deployables, own entities and known capabilities. Unknown terrain is not traversable through the normal movement API. Actual movement follows the projected route and can stop at an unexpected obstacle or reaction.

## Concrete weaknesses found in the original bot

The old planner returned a mostly fixed list and selected its first candidate. It repeatedly purchased infrastructure without a complete resource plan, could leave weavers without farmland, accumulated raw resources without converting them into objectives, and often failed to unlock scout capture. It did not coordinate attack order, broadly evaluated movement by proximity, and frequently stalled on narrow routes or disconnected coasts. It already used the game’s projection for modern games; this update strengthens that boundary and its regression coverage rather than claiming the original modern bot was universally omniscient.

The initial six baseline self-play games all reached their 80-round cap. Baseline code is frozen as JavaScript under `scripts/bench-baseline/`, imports the current unchanged game rules, and is never imported by the application or compiled into `dist`.

## Shared planner

`planner.ts` selects a strategic goal independently of execution: survive, secure territory, attack a strategic building, develop a monument, or explore. Goals retain their start, progress, stall count and reason across turns and saves. Close scores retain the current plan; urgent home threats override it. Stalled plans can diversify into the economic route. Scout destination assignments persist, reserve separate reachable landmarks, and are discarded when owned or obsolete. Revisits decay and dead-unit assignments are pruned.

`economy.ts` recursively works backward from purchases to missing resources and production chains. It forecasts pending buildings, accounts for exclusive resource claims, reserves inputs for purchases affordable within a short income horizon, pauses surplus processors and resumes needed output. The production-control decision uses extraction income independently of the processor’s own enabled flag; this fixes an enable/pause feedback loop found during the personality league. Trade buys specific shortfalls and sells resources above planned reserves. A stalled textile chain can fall back to a market and license. Every personality prioritizes an affordable monument and an immediate HQ kill.

Construction sites score useful unclaimed output, room for recruitment, distance from home, visible danger and coastal access. Sites preserve passable connectivity and pending recruitment cells, and reserve undeveloped farm/weaver neighbors. Dead ends may be built on when they do not disconnect a route. The planner considers a bounded shortlist of sites rather than searching all combinations of future buildings.

Tactical candidates include attacks, specialist actions, a small set of useful moves per unit, purchases and economic actions. Up to 36 previews per decision reuse the real rules through `previewCommand`. Two-action attack sequences account for damage, retaliation, guardian interception and focus fire. Move-then-attack previews evaluate the resulting attack opportunity. Immediate strategic building kills are ordered before ordinary skirmishes so a crowded battle cannot exhaust the preview budget first. Material loss includes friendly splash damage. Movement scores add visible threat estimates, cover, stale-information uncertainty, bomb escape, siege escort and allied route-clearing. Transports seek boarding opportunities, known landing shores and unexplored water frontiers.

This is bounded tactical search plus strategic heuristics, not an optimal solver. Threat reach is a conservative estimate rather than a full adversarial response search. Two-action previews do not predict hidden reactions, future enemy turns or a complete amphibious campaign.

## Fairness boundary

`decisionView` projects authoritative state before any goal, candidate, site, route, threat score or preview is generated. It also removes authoritative sequence numbers, action/effect metadata, metrics, camera data and other bots’ plans. Its allocation counter is derived only from observed entity IDs. The map seed is not available to the planning internals for regenerating hidden terrain.

Current enemies may be attacked. Remembered buildings may be reconnaissance destinations but never direct attack targets. Last-seen unit records contribute only a small uncertainty penalty, not live occupancy or an exact current threat. Unknown terrain remains unknown. Navigation, including occupancy and candidate generation, uses only this decision view. Previews require a projection and reject EndTurn, so they cannot advance hidden opponent production or invent future sightings.

Only `execute` sees authoritative state when applying the chosen command. The bot then replans from its new observations. A legal-looking construction or movement may legitimately fail because of hidden information. Such failures are recorded in benchmark results; they are not silently filtered through an omniscient legal-action oracle. Rejected construction cells are remembered for four further rounds, allowing another observed site to be considered. This memory comes from actual execution feedback and then expires; it is not inferred by consulting hidden buildings.

Regression tests compare the complete decision, goal, candidate count and preview count under identical observations while changing hidden units, buildings, traps, terrain, opponent stock/capabilities and authoritative counters. Coverage includes stale-route occupancy, hidden construction exclusion zones, visible combat with active previews, and a visible change that should affect the decision. These tests are targeted evidence, not a formal information-flow proof.

## Personalities and configuration

The campaign’s existing controller selector now exposes five bot choices. “Bot · varied” derives a reproducible choice from seed and faction. Old saves without a choice use the same deterministic fallback; optional plan memory and camera views remain compatible with the existing save mechanism.

| Personality | Shared-engine preferences |
| --- | --- |
| Aggressive | Earlier barracks/workshop pressure, larger fighter and siege commitments, lower risk penalties, priority on exposed military opportunities. |
| Defender | Higher danger penalties for movement and construction, protected home economy, counterattacks and a smaller offensive commitment. Still seeks territory or a monument. |
| Industrial | Earlier useful tools, metal and planks capacity, greater economic-goal weight, investment tied to bottlenecks rather than every technology branch. |
| Trader | Earlier markets, stronger shortfall purchases and surplus sales, license purchases tied to needed goods; direct production remains available when trade cannot help. |
| Explorer | Earlier scouting and exploration, stronger frontier scores, more guild scouts on larger maps, discovery followed by reachable landmark exploitation. |

All share emergency defense, legal execution, capture timing, favorable combat and immediate victory opportunities. A profile is a preference, not permission to ignore survival. The league measurements below describe observed behavior separately from these intended preferences.

## Reproduction

Run in the private Termux checkout (`/data/data/com.termux/files/home/verdant-frontiers`), where executable tools and dependencies work reliably. The shared copy is `/storage/emulated/0/Development/Verdant-Frontiers`.

```sh
npm ci
npm test
# Initial pre-tuning baseline, six games:
node scripts/benchmark-ai.mjs --mode=baseline --rounds=80 --seeds=tune-ash,tune-birch --out=docs/ai-baseline.json
# Final comparison on tuning seeds, same map and bot seats swapped:
node scripts/benchmark-ai.mjs --mode=mixed --rounds=100 --seeds=tune-ash,tune-birch --out=docs/ai-tuning-final.json
# Maps reserved until after initial tuning:
node scripts/benchmark-ai.mjs --mode=mixed --rounds=100 --seeds=eval-cedar,eval-dune --maps=continental,highlands,archipelago,river --out=docs/ai-evaluation.json
# Fresh seeds reserved after the rejection-memory fix:
node scripts/benchmark-ai.mjs --mode=mixed --rounds=100 --seeds=holdout-spruce,holdout-tide --maps=continental,highlands,archipelago,river --out=docs/ai-holdout.json
# Adjacent personality pairs, with seats reversed:
node scripts/benchmark-ai.mjs --mode=self --rounds=100 --seeds=league-elm --maps=continental,highlands,lakes,river,archipelago --out=docs/ai-personality-league.json
# Controlled opening comparisons on identical maps and both seats:
node scripts/ai-personality-openings.mjs
# Military-only comparison:
node scripts/benchmark-ai.mjs --mode=mixed --rounds=100 --seeds=military-check --maps=continental,highlands --personality=aggressive --victory=military --out=docs/ai-military.json
# Dedicated runtime measurement, without other builds/simulations running:
node scripts/ai-performance.mjs
npm run android
python3 scripts/verify-apk.py
```

The full-game matrices use 12×12 maps, fog enabled, all victory routes, normal starting resources, the 30-successful-action/90-attempt turn limits, and deterministic preview quotas. Mixed games keep the new personality fixed while swapping its seat against the old bot. The league reverses each pair’s seats. The initial baseline used the original bot’s seed-derived profiles; it ignores the new personality configuration.

Add `--trace=true` to retain major successful decisions with goal/reason; errors are always sampled in the trace and counted fully. `--state=/absolute/path/prefix` writes final authoritative states for local diagnosis. `--size`, `--players`, `--personality`, `--fog=false`, `--victory=military` and `--timeMs=60` support additional scenarios. JSON records include per-side actions, purchases, recruitment, capability timing, goals, explored cells, owned landmarks, resources, failures and decision-plus-execution turn time. A turn-limit result is a draw, never an inferred win based on material. The engine increments its round counter after completing the round, including an end-of-round win: a reported round 101 can therefore represent victory after the 100th completed round.

## Checks and delivery

The full suite passes 164 tests, including 20 AI regression tests and the normal UI personality-selection/save test. Existing rules, tutorials, offline assets, saves, camera behavior, bot playback and UI checks continue to pass. The Android APK builds as version 3.7.0 (14), retains `app.verdant.frontiers`, and passes signature/alignment and packaged-asset verification.

Timing is measured with Node v24.18.0 on Android arm64 in this Termux environment. Normal UI decisions have a cooperative 60 ms budget, plus the existing turn action/attempt caps and event-loop yielding between actions. Tests and default benchmarks use deterministic work quotas. The timeout is not a hard real-time preemption: projection, a single preview or a small in-progress loop may finish after the deadline. The legal fallback is EndTurn. Stress turn timings include real rule execution but exclude WebView rendering, animation and autosave costs.

The stress harness creates legal round-70 positions on 24×24 and 32×32 maps with four factions, 80 units on a contested central front, developed home infrastructure and both fog settings. It compares deterministic and budgeted decisions for eight player turns per case. These synthetic positions deliberately exercise congestion and combat; they are not organic full-game outcomes or evidence of win rate on large maps.

No physical touchscreen/WebView frame-rate or installation automation was run. Large-map results below are stress scenarios rather than completed 24×24/32×32 tournaments. Natural games in this sample do not establish that the monument supply chain is competitive; targeted tests do establish affordable monument construction and correctly holding its victory timer. Expensive advanced imports, blocked coasts and contested narrow routes remain important limits.

## Final measured results

These are final-code runs, not the earlier provisional updates in chat. Baseline self-play is a different matchup and used an 80-round cap; the direct old-versus-new comparisons below use identical 100-round caps for both sides.

| Matrix | Games | New wins | New losses | Turn-limit draws | Victory routes |
| --- | ---: | ---: | ---: | ---: | --- |
| Original bot vs itself, initial baseline | 6 | — | — | 6 | None |
| Tuning maps, old vs new | 12 | 5 | 0 | 7 | 5 territorial |
| First evaluation maps, after feedback fix | 16 | 11 | 0 | 5 | 11 territorial |
| Fresh held-out maps | 16 | 9 | 0 | 7 | 1 military, 8 territorial |
| Military-only maps | 4 | 3 | 0 | 1 | 3 military |

Across the 48 final old-versus-new games: **28 wins, 0 losses, 20 draws** for the new bot. This is evidence against the frozen baseline, not a claim of optimal play or an estimated human rating. No natural economic victory occurred in these matrices. The completed games on fresh held-out maps had a median reported winning round of 38.

The first evaluation set was initially held out, then used to diagnose repeated construction rejection. The same 16 cases improved from **10 wins / 0 losses / 6 draws and 345 rejected new-bot attempts** to **11 / 0 / 5 and 5 rejections** after adding feedback memory. Consequently, those reruns are validation cases, not untouched held-out evidence. `holdout-spruce` and `holdout-tide` were reserved until after that fix: **9 / 0 / 7**, with 23 rejected attempts. The source of all rejections remains the normal rules API; failed actions do not alter game state.

Final tuning, first evaluation, fresh holdout and military-only matches recorded respectively **2, 5, 23 and 0** rejected new-bot attempts, versus **1,274, 321, 1,221 and 139** for their baseline opponents. Repeated construction failures are much reduced but not eliminated; the memory deliberately expires. Rejection counts are not a formal fairness metric, and the sampled error traces do not record every old-bot rejection when their log cap is reached.

On the first evaluation maps, wins by layout were continental **4/4**, highlands **3/4**, archipelago **1/4**, and river **3/4**. On the fresh maps they were **2/4**, **3/4**, **2/4**, and **2/4**. Highlands were consistently favorable in this small sample. Coastal results and starts vary substantially. All seven fresh holdout draws occurred with the new bot in seat 1, a concrete remaining geography/start asymmetry; swapping seats was essential to expose it.

### Concrete diagnosed cases

- Initial baseline, `archipelago / tune-ash`: one side finished 80 rounds with zero textile/tools and no captured landmarks despite 99 wood, 66 pearls and 120 gold. The frozen fixed list did not convert its stockpile into capture or transport capability.
- `continental / eval-dune`, new bot in seat 0: the pre-feedback bot repeatedly tried construction at `(9,4)` and drew. Remembering the actual refusal let it choose another site; the final bot won territorially in reported round 33. This is the same-seed regression evidence for the rejection-memory change, not held-out evidence.
- The retained traced case `river / holdout-spruce`, Trader in seat 0, wins territorially in reported round 30. It completes the capture chain, makes 49 trades, and owns two landmarks. With the same bot in seat 1 it draws at the cap: one landmark, no completed shipyard, 266 wood, 168 textile and 80 gold. The final state and trace show a real conversion/logistics stall despite abundant stock. The planner still lacks a robust settlement-redesign or multi-stage amphibious plan when its chosen infrastructure and routes cease to help.
- The military-only matrix resolves three of four matches by destroying the opposing HQ, so success is not exclusively a consequence of enabling territorial victory. In the mixed-victory matrices, scout capture remains the dominant successful route.

The latter limitations are measured observations. Improving settlement redesign, explicit bridge/ferry destination plans and coordinated siege advances is a hypothesis for further work, not a measured improvement delivered here.

## Observed personality behavior

The ten-game league uses adjacent profile pairs on five layouts with both seats, giving four appearances per personality. Eight games finish territorially and two reach the turn limit. This small, non-all-pairs league is diagnostic rather than a reliable ranking.

| Personality | Wins / losses / draws | Notable observed behavior across four appearances |
| --- | --- | --- |
| Aggressive | 0 / 2 / 2 | Committed to siege recruitment; military investment delayed capture in some games. |
| Defender | 2 / 2 / 0 | Held safer positions and used counterattacks; could still finish via territorial capture. |
| Industrial | 3 / 1 / 0 | Completed useful production/capture chains consistently in this sample. |
| Trader | 2 / 2 / 0 | Built markets and used purchases/sales to support its objective chains. |
| Explorer | 1 / 1 / 2 | Started scouts early; island route problems still prevented some discoveries becoming wins. |

A separate controlled test runs all five profiles on identical 16×16 continental and river openings, both seats, through 18 rounds. These twenty shorter scenarios test behavior, not full-game strength:

| Personality | First scout rounds (four cases) | First market rounds | First toolmaker rounds | Mean explored cells at the cap |
| --- | --- | --- | --- | ---: |
| Aggressive | 2, 2, 2, 2 | —, —, —, 18 | 12, 15, 15, 15 | 151.5 |
| Defender | 3, 2, 3, 2 | —, —, —, 16 | 15, 11, 15, 10 | 142.0 |
| Industrial | 3, 2, 3, 2 | —, —, —, 14 | 15, 11, 15, 10 | 142.0 |
| Trader | 3, 2, 3, 2 | —, 12, —, 8 | 14, 11, 15, 11 | 158.8 |
| Explorer | 2, 2, 2, 2 | —, —, —, — | 12, 11, 12, 11 | 156.0 |

Aggressive queued/received siege engines in all four controlled openings; the other profiles did not. Trader established markets earlier in two cases and made 15 trades, compared with Defender’s 5 and Industrial’s 7. Explorer and Aggressive obtained their first scout in round 2 in all four cases, while the other profiles waited until round 3 in two cases. Defender and Industrial often share the same early production chain; these data do not establish that every profile has a distinct opening on every map. Explorer also did not universally lead exploration by round 18. Personality preferences create differences without overriding shared survival and victory logic.

## Measured turn time

Eight synthetic stress cases, eight player turns each, use the same legal rules and bot entry point. Zero actions were rejected in all eight cases. Wall times are sensitive to device load and are not guarantees. `p95` turn time is effectively the maximum in an eight-turn sample.

| Map | Fog | Budget | Decision median / p95 / max (ms) | Turn median / max (ms) | Executed commands |
| --- | --- | --- | --- | --- | ---: |
| 24×24 | On | Deterministic | 7.29 / 32.7 / 62.24 | 465.74 / 757.43 | 185 |
| 24×24 | On | 60 ms cooperative | 6.6 / 34.97 / 47.24 | 459.8 / 805.61 | 185 |
| 24×24 | Off | Deterministic | 35.56 / 90.24 / 111.42 | 1513.74 / 1961.28 | 191 |
| 24×24 | Off | 60 ms cooperative | 38.29 / 63.26 / 65.75 | 1385.4 / 1732.65 | 130 |
| 32×32 | On | Deterministic | 8.45 / 44.02 / 57.29 | 560.61 / 988.25 | 186 |
| 32×32 | On | 60 ms cooperative | 8.34 / 44.09 / 58.14 | 558.89 / 979.51 | 186 |
| 32×32 | Off | Deterministic | 61.06 / 145.12 / 181.6 | 2658.7 / 3252.35 | 185 |
| 32×32 | Off | 60 ms cooperative | 54.34 / 63.61 / 67.99 | 2068.55 / 2560.8 | 122 |

The UI budget cuts the heaviest fully visible search workload, but it can also stop a turn earlier or choose a different action; it is not strength-equivalent to an unlimited deterministic run. The win-rate matrices use the deterministic work quota. With fog enabled, the large stress cases completed the same command counts in both modes. Normal 12×12 fresh-holdout new-bot turns had per-game p95 values from 15 to 112 ms and a maximum observed complete turn of 145 ms. Those timings include rules execution but not presentation.

## Result files

- [Initial baseline](ai-baseline.json), [final tuning comparisons](ai-tuning-final.json), [pre-feedback evaluation](ai-evaluation-before-feedback.json), [evaluation rerun](ai-evaluation.json), [fresh holdout](ai-holdout.json), [military-only comparison](ai-military.json), and [compact summary](ai-summary.json).
- [Personality league](ai-personality-league.json), [controlled openings](ai-personality-openings.json), [large-map performance](ai-performance.json), and [traced case study](ai-case-study.json).

To reproduce the traced case and optionally save its complete final states:

```sh
node scripts/benchmark-ai.mjs --mode=mixed --rounds=100 --seeds=holdout-spruce --maps=river --personality=trader --trace=true --state=/tmp/landwright-case --out=docs/ai-case-study.json
```

Use a writable private-storage path instead of `/tmp` if that path is unavailable in your Termux setup. The benchmark reports first-observed construction/recruitment/capability rounds; an order completed during the final EndTurn can appear at the next round number.
