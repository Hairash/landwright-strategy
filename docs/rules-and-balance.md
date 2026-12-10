# V2 rules, balance and migration

The complete requested tables are preserved in `brief-v2.md`. Executable values are centralized in `src/config/balance.ts`; production order and cost compatibility are in `src/engine/economy.ts`. New matches use V2 rules and fog by default.

## Economy and infrastructure

Ten renewable/global resources: wood, food, ore, planks, bricks, metal, textile, tools, equipment and gold. HQ: +2 wood/+1 food. Farms and fisheries: +1 food per claimed farmland/water. Lumber and mines: +2 wood/ore per claimed forest/mountain. Weavers: +1 textile per farmland; oldest operational extractor globally claims each resource tile, including competition with farms. Bridges keep underlying water eligible for fisheries.

Sawmill 3 wood → 2 planks; watermill 2 wood → 2 planks; masonry 3 ore → 2 bricks; smelter 2 ore → 1 metal; toolmaker 1 metal + 2 wood → 1 tool; armory 1 metal + 1 textile → 1 equipment. Collect HQ/extraction/landmark income first, then stable ID order within dependency stages. Each enabled building processes exactly one affordable complete batch; paused/starved buildings produce nothing. The HUD projects the same logic without mutating state, using known information.

Capabilities are permanent on completion, not payment: Barracks → walls; Agricultural Center → farmland; Engineering Guild → forest/bridge/stone-wall/fort; Training Grounds → fighter capture/counterattack; Explorers Guild → scout mountain movement; Shipyard → lighthouse; Merchants Guild → advanced licenses. Pure capability guilds cannot be duplicated after learning or while one is pending. Local recruitment still requires a surviving operational recruitment building.

Farmland costs 2 wood and three owner-turn intervals; forest planting takes two; clearing forest/farmland takes one. Bridges cost 3 planks + 1 tool, take two intervals, and can extend from a completed bridge. A worker cannot move/board while working. Cancellation or death loses spent materials.

## Units, water and combat

Scout: HP 2, movement 3, sight 4, cost 6 food + 2 wood, immediately available at HQ. Other roster values follow the brief. Fighters damage units only; siege engines alone damage buildings. Counterattacks require defender Training Grounds. A unit may move then attack once; attack consumes remaining movement.

Ground/sea transports carry 3/4 non-transport ground units. Passengers have no map position or vision. Explicit adjacent unload uses passenger movement rules and leaves it inactive until next owner turn. Ships move only on underlying water, including bridges. Land units use bridges at cost 1; unlocked scouts cross mountains at cost 1. All occupants, including ships on bridges, share one slot; every building blocks movement.

Warships select a visible enemy unit within Manhattan range 3. Simultaneous damage: 2 center, 1 orthogonal splash to all units including friendlies/self. Passengers inside surviving transports are untouched; destroyed transports lose all passengers. Buildings and terrain are ignored absolutely. UI cross preview lists only observed victims; hidden outcomes remain unknown.

## Fog and Undo

Each player, including each bot, has independent current visibility and last-observed cell snapshots. Sources use the specified Manhattan radii; no occlusion. Loaded passengers and unfinished buildings grant no sight. Own unfinished buildings remain known. Grey snapshots retain terrain, bridges, landmarks and remembered buildings; enemy units never appear outside sight. Enemy stocks/licenses/unknown capabilities are not exposed through the observer projection.

Rendering, tooltips, paths, build previews and AI consume the same projection. Route planning uses visible/remembered terrain only. Authoritative execution advances each path step, refreshes observations, and stops generically at an unexpected obstacle, charging actual movement only. Hidden construction exclusion returns a generic rejection. Observed completed infrastructure can establish knowledge of a permanent enemy capability; an unobserved enemy Training Grounds is explicitly uncertain in previews.

Undo snapshots the exact full pre-command state. Only the most recent eligible human command can be undone once; failed commands/selections do not replace it. End turn, bot actions, terminal victories and actions revealing new/changed observations invalidate it. Observations from intermediate route steps count, not just final visibility. The single non-recursive snapshot is serialized and validated, allowing eligible undo after reload; no chain/redo.

## Trade, landmarks and maps

Each operational market has 3 buy/sell batches per owner turn, reset at owner turn start. Basic wood/food/ore trades need no license. Permanent Timber/Masonry/Metal/Textile/Industrial/Military licenses follow the brief's prices; the final two also need Merchants Guild. Buying is strictly worse than selling; license purchase does not consume a batch.

Map patterns: Continental, Lakes, Great River, Archipelago, Inland Sea, Highlands, or seed-selected Random. Sizes 12/16/24/32 use landmark totals 3/5/8/12 and thresholds 2/4/6/9. Natural farmland is sparse (0–2%); zero is valid. Every start gets construction land, wood, ore and an inlet to coherent water. Small four-player maps relax water targets slightly to preserve usable starting areas. Placement uses deterministic bounded farthest-point spacing; debug metrics record water/farmland percentages and landmark spacing.

Trained fighters capture by remaining from arrival until the start of their next turn. Leaving, boarding or death interrupts. Current owner keeps benefits until completion. Granary +2 food, quarry +2 ore, trading post +1 gold, grove +2 wood, tower radius-5 vision. Threshold/monument must qualify across five complete global rounds; losing qualification resets immediately. Tie break: economic before territorial, then lower faction number. HQ elimination removes assets and neutralizes landmarks; last HQ wins regardless of enabled military condition.

## Save upgrade and deliberate compatibility choices

Schema 1 → 2 migration preserves the original map, coordinates, units, buildings, passengers, stocks, paid pending spawn choices, work and historical landmark count. It adds zero stocks for the five new resources, production flags, bridges/knowledge, capabilities and licenses. Completed infrastructure grants its capability. Existing classic saves keep fog disabled, historical territorial threshold, classic food/recruitment rates and former free worker/capture/counterattack capabilities. This avoids radically changing an unfinished classic match; new matches use all V2 restrictions. New processed trade still needs licenses; existing metal trading is grandfathered via the Metal license.

The original save is not deleted when validation/migration fails; Continue offers original-JSON recovery export. Existing app identity, signing key and WebView origin remain unchanged. Old tutorial completion marks survive; a partly completed classic practice board restarts that scenario under current rules, because its timings/goals changed. Tutorial and campaign save slots remain independent.

## Practical limits and assumptions

Bots are deterministic bounded heuristics, not strong strategic opponents. They use projected knowledge, develop food and production, scout, trade, unlock capabilities, attempt bridges and basic ship transport, and can pursue economic/territorial victory. Naval tactics and choosing between isolated landing sites remain simple; not every seeded match is guaranteed to finish within a short simulation window. Headless checks use a documented action budget and have no animation delay.

Map distribution is validated by deterministic tests and recorded metrics. Landmark scoring currently uses Manhattan regional fairness and land/water feasibility by construction; it does not run exhaustive multimodal travel-distance optimization or statistical balance searches. Individual maps can therefore favor a player. Camera and controls have DOM/Canvas-model checks, not physical-device visual QA. No real-browser or installed-device session was available here.
