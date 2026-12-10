# Codex Prompt — Strategy Game Expansion (Version 0.2–0.7)

## 1. Objective and working environment

Update the **existing playable turn-based economic strategy game**. This is an incremental expansion, not a new game or a rewrite. The current prototype is enjoyable; preserve its working mechanics, visual identity, controls, and architecture wherever compatible with the changes below.

The expansion should introduce fog of war, scouts, richer production chains, infrastructure-based progression, maritime gameplay, more interesting map generation, balanced food production, distributed landmarks, an improved trading system, and a polished icon-first mobile UI.

The game is developed with Codex directly on an Android phone using Termux. Keep the existing TypeScript/Vite/Canvas/HTML/CSS/PWA stack (or the compatible stack already implemented in the repository). Keep it offline-capable, landscape-first, installable as a standalone PWA, and compatible with the current deployment workflow. Do not introduce a backend, online multiplayer, native Android SDK/Gradle requirements, desktop-only tools, heavy dependencies, or remote asset requirements. Keep automated tests and builds runnable in Termux. Preserve single-player, hot seat, mixed human/bot games, and existing save/export functionality.

Before implementing, inspect the repository, README, actual rules/configuration, current UI, storage schema, test suite, and working commands. Run the existing tests if possible. In particular, check how the existing marketplace allowance resets and how movement, recruitment, save/load, turns and bot commands work. Treat this specification as the new desired behavior where it conflicts with the original prompt or current implementation. Preserve unrelated existing behavior. Numerical values below are suggested initial balance settings; centralize them and adjust only with a documented reason. Do not silently drop requested features.

## 2. Non-negotiable core rules

- Square grid, orthogonal adjacency and movement, Manhattan distance for range and visibility.
- Strict tile occupancy: a tile contains at most one independently positioned unit OR one building, never both. All buildings, friendly or enemy, block movement; units block movement and cannot stack or pass through one another.
- Landmarks and terrain improvements are map features, not independent occupants. Transport passengers have no independent map position.
- Recruitment requires the player to choose an empty orthogonally adjacent spawn tile appropriate to the unit. Pay immediately; complete on the next owner turn. If that chosen tile becomes invalid, retain the paid pending order, allow the player to choose another legal adjacent tile for free, and retry according to the existing recruitment rules. Never spawn inside a building or silently pick a replacement tile. Each recruitment building supports one order per turn and cannot take another while an order is pending.
- Construction is direct, without workers, on eligible unoccupied grassland, subject to visibility, resources, existing enemy-building exclusion radius (minimum distance 3), and new capability prerequisites. Landmarks and bridges cannot host buildings. New buildings complete on the owner's next turn. No territorial ownership requirement for normal construction.
- Preserve deterministic combat and specialization. Fighters damage units only; siege engines damage buildings only; workers modify terrain only. No archers, magic, science points, formal research tree, unit upkeep, healing, repairs, or physical resource delivery.
- All humans and bots use the same validated engine commands. No direct state mutation by UI or AI. Preserve centralized configurable balance values, seeded generation, deterministic rules, and versioned saves.

## 3. Fog of war and information model

Enable fog of war by default in new games. Provide an option to disable it in game setup for testing and players who prefer the old behavior.

Maintain independent knowledge for every player, including bots:

1. **Unexplored** — dark/unknown tile. Do not show actual terrain, resources, landmarks, enemies, or buildings.
2. **Explored but not visible** — muted grey/desaturated snapshot of the last observed terrain, terrain improvements, landmarks and enemy buildings (including their last known ownership/status where relevant). Never show live enemy units here. Do not update the snapshot using hidden changes. Clearly distinguish last-known buildings from currently observed ones.
3. **Currently visible** — render actual terrain, improvements, buildings, units and landmarks.

Visibility is the union of Manhattan-radius areas around the player's on-map units and completed buildings. Map edges clip the radius. No terrain occlusion or line-of-sight raycasting in this version. Pending own buildings are known to their owner but grant vision only when completed. Loaded passengers do not grant independent vision.

| Source | Visibility radius |
|---|---:|
| Ordinary land unit | 2 |
| Ordinary building | 2 |
| Headquarters | 3 |
| Scout | 4 |
| Watchtower | 5 |
| Ship (both types) | 3 |
| Lighthouse | 5 |
| Controlled Ancient Tower landmark | 5 |

Recompute visibility and update snapshots after each relevant state change: movement (including intermediate path steps), spawning, construction completion, destruction, capture/loss of vision-granting landmarks, embark/disembark, and terrain changes. Do not reveal hidden information through resource previews, pathfinding overlays, tooltips, animations, notifications, combat previews or bot decision-making. Own resources and objects are always available to their owner; public victory counts/countdowns and monument announcements are allowed, but do not disclose hidden coordinates or enemy positions.

Construction, recruitment spawn selection, terrain work and attacks require currently visible target cells. Path previews may use currently visible or remembered terrain, but not actual hidden occupancy/terrain. Do not offer routes through wholly unexplored cells; units can explore by moving into their currently visible frontier. Validate movement step by step on authoritative state; if an unexpected obstacle invalidates the route, stop at the last legal step, consume only actual movement, update vision, and give a generic explanation. Keep hidden enemy construction exclusion checks authoritative, but never paint hidden enemy positions or exact exclusion zones; return generic construction rejection if a hidden blocker is involved. Bots must not inspect hidden state to plan or score actions.

For hot seat, hide the board during handover and display only the incoming player's knowledge after confirmation. No flash of the previous player's map or full state. Fog-disabled games use full visibility.

## 4. Scout

Add a non-combat Scout, recruitable at Headquarters **from the very beginning of the match**, without any prerequisite building or license. A player can recruit multiple scouts over time, sharing the normal HQ recruitment allowance with workers. Keep the existing starting worker; a free starting scout is not required.

- HP 2; movement allowance 3; visibility radius 4.
- Cost: 6 food + 2 wood.
- Cannot attack units/buildings, counterattack, modify terrain, capture landmarks or sabotage.
- Forest movement cost remains 2; ordinary grassland/farmland/bridge cost 1.
- After completing the Explorers' Guild, all current and future scouts may traverse mountains at cost 1. Before this unlock mountains are impassable for scouts too. Mountain tiles still cannot host buildings and all occupancy constraints remain in force.
- Scouts can be transported by ground transports and transport ships. No visibility from a scout while it is a passenger.

## 5. Expanded resources and economic rules

Use ten global resources. All must have a direct unit, building or action cost; do not make resources useful only as inputs to other production chains. Keep the three basic resources sufficient to establish the basic economy, recruit workers/fighters/scouts, and construct early infrastructure. Avoid prerequisite cycles or a requirement to trade before establishing a viable economy.

| Resource | Category | Main source | Example direct uses |
|---|---|---|---|
| Wood | Basic | HQ, lumber mill | Basic buildings, fighters, scouts |
| Food | Basic | HQ, farm, fishery | All recruitment |
| Ore | Basic | Mine | Basic walls, Agricultural Center, processing buildings |
| Planks | Processed | Sawmill, watermill | Bridges, ships, land transports, shipyard |
| Bricks | Processed | Masonry | Stone walls, fort, advanced guilds |
| Metal | Processed | Smelter | Siege engines, workshop, Training Grounds |
| Textile | Processed | Weaver | Ships, Explorers' Guild, shipyard |
| Tools | Combined | Toolmaker | Bridge work, Engineering Guild, Explorers' Guild |
| Equipment | Combined | Armory | Warships, fort |
| Gold | Commercial | Market, trading post landmark | Trade licenses, Merchants' Guild, monument |

### Extraction and processing buildings

Keep the existing spatial economy: one eligible terrain tile supplies at most one extractor across all players and extractor types; use existing earliest-construction/stable ID priority. Farms and weavers explicitly compete for the same farmland cells. Reassign tiles if eligibility changes or a producer is destroyed. Resources are renewable. Bridges retain underlying water and can supply fisheries. Highlight actual assigned tiles where visible and show output/preview without leaking fogged information.

| Building | Output per owner turn | Construction cost | HP |
|---|---|---|---:|
| Headquarters | 2 wood + 1 food | Starting only | 16 |
| Lumber mill | 2 wood per assigned forest | 6 wood | 4 |
| Farm | 1 food per assigned farmland | 6 wood | 4 |
| Mine | 2 ore per assigned mountain | 8 wood | 4 |
| Fishery | 1 food per assigned water | 6 wood | 4 |
| Weaver | 1 textile per assigned farmland | 8 wood + 2 ore | 4 |
| Sawmill | 3 wood → 2 planks | 8 wood + 2 ore | 5 |
| Watermill | 2 wood → 2 planks | 10 wood + 3 ore | 5 |
| Masonry | 3 ore → 2 bricks | 8 wood | 5 |
| Smelter | 2 ore → 1 metal | 10 wood | 5 |
| Toolmaker | 1 metal + 2 wood → 1 tool | 8 wood + 4 planks | 5 |
| Armory | 1 metal + 1 textile → 1 equipment | 8 wood + 4 bricks | 5 |

Fishery and watermill require orthogonal adjacency to water. A watermill does not claim a water tile; multiple watermills may be adjacent to the same water cell, subject to occupancy. Fishery output does use exclusive tile assignment. All are placed on grassland like ordinary buildings.

Every automatic processing building (including existing smelters) gets an independent production enabled/disabled toggle. Process one recipe batch per building per owner turn. First collect HQ, extractor and landmark income, then process buildings in deterministic dependency order (planks/bricks/metal before tools/equipment; stable order within each stage). Newly produced inputs may be consumed by later stages that same turn. Skip a batch entirely when inputs are insufficient; never produce partial batches or negative resources. Show active/paused/starved status and actual/projected input/output. Calculate projected net resource flows with the same production logic on a non-mutating simulation using player-available information, and distinguish estimates where fog or pending changes matter. No automatic market conversion.

### Food rebalance

Keep wood production/cost pressure largely unchanged; the current wood bottleneck is enjoyable. Reduce excessive food availability and increase recruitment pressure without adding upkeep:

- Starting stock: 15 wood, 10 food, zero other resources unless current configuration needs a documented adjustment.
- HQ food production: 1 per turn (wood remains 2).
- Farm output: 1 per adjacent assigned farmland.
- Natural farmland: approximately 0–2% of land, small sparse patches, no guaranteed farmland cluster. Zero natural farmland is valid.
- Worker: 4 food; fighter: 10 food + 2 wood; scout: 6 food + 2 wood.
- Siege engine: 8 wood + 3 metal + 4 food; ground transport: 6 wood + 2 metal + 2 planks + 4 food.
- Farmland creation needs Agricultural Center unlock, costs 2 wood and takes 3 owner-turn intervals.
- Fisheries are a viable alternative food economy, but keep production per assigned water tile at 1, not 2. Do not add a hidden flat fishery bonus.
- Never add food consumption/upkeep to existing units. Workers must remain the cheapest food-recruitment option among land units; use the ship costs in section 8 (transport ships are crewed vessels, not a substitute for worker recruitment).

Test early starts with zero farmland, on continental maps and islands. Players must be able to create a self-sustaining food economy from starting resources, HQ income, basic extraction, and the Agricultural Center or fisheries. If actual gameplay shows a deadlock or an extreme bottleneck, make a small documented config change rather than removing the intended scarcity.

## 6. Progression through infrastructure (no technology tree)

Buildings can grant player-wide construction, worker-action and unit-ability capabilities. No science resource, research timer, magic, generic tech points, or mandatory civilization eras.

Capabilities unlock permanently when the prerequisite building **completes**, not when construction starts. Apply to existing and future units. Losing or demolishing the prerequisite later does not remove a learned capability. Persist unlocked capabilities in save data. However, destroyed production/recruitment buildings stop producing/recruiting and must be rebuilt to perform their local functions. Capabilities do not substitute for the local recruitment building.

| Capability / feature | Requirement |
|---|---|
| Scout recruitment | HQ; available immediately |
| Basic wall construction | Completed Barracks |
| Farmland creation | Completed Agricultural Center |
| Forest planting | Completed Engineering Guild |
| Bridge construction | Completed Engineering Guild |
| Stone wall and fort construction | Completed Engineering Guild |
| Fighter counterattack | Completed Training Grounds |
| Fighter landmark capture | Completed Training Grounds |
| Scout mountain traversal | Completed Explorers' Guild |
| Lighthouse construction | Completed Shipyard |
| Advanced tools/equipment trade licenses | Completed Merchants' Guild |

Default worker actions (no unlock): clear forest to grassland and convert farmland back to grassland. These are sufficient for opening building sites and can continue using the existing one-turn durations. The unlocks above should replace the corresponding previously free abilities for new games.

### New infrastructure and other buildings

| Building | Cost | HP | Function / prerequisite |
|---|---|---:|---|
| Agricultural Center | 8 wood + 2 ore | 5 | Permanently unlock farmland creation |
| Engineering Guild | 6 planks + 6 bricks + 3 tools | 6 | Permanently unlock forest planting, bridges, stone walls and forts |
| Training Grounds | 10 wood + 6 food + 2 metal | 6 | Permanently unlock fighter counterattack and landmark capture |
| Explorers' Guild | 8 wood + 4 textile + 2 tools | 5 | Permanently unlock scout mountain movement |
| Merchants' Guild | 6 planks + 4 bricks + 6 gold | 5 | Enables purchasing tools/equipment trading licenses |
| Barracks | 10 wood | 6 | Recruit fighters; unlock basic walls |
| Workshop | 12 wood + 3 metal | 6 | Recruit siege engines and land transports |
| Watchtower | 6 wood + 2 ore | 5 | Radius 5 vision; no attack |
| Basic wall | 3 wood + 1 ore | 6 | Passive blocker; Barracks unlock |
| Stone wall | 2 bricks + 1 ore | 12 | Passive blocker; Engineering Guild unlock |
| Fort | 6 bricks + 2 metal + 2 equipment | 16 | Passive strong blocker; recruits fighters; Engineering Guild unlock |
| Shipyard | 8 planks + 3 metal + 3 textile | 6 | Coastal; recruits both ship types; unlocks lighthouse |
| Lighthouse | 4 planks + 3 bricks | 5 | Coastal radius 5 vision; Shipyard unlock |
| Market | 10 wood + 2 ore | 5 | Trade basic resources, buy licenses, conduct unlocked trades |
| Great Monument | 40 wood + 30 food + 20 metal + 30 gold | 16 | Economic victory; preserve existing rules |

The Market cost deliberately uses basic resources instead of requiring metal, making early commercial development possible. For new guilds/buildings, the table is a first balancing pass. Duplicate guilds do not grant repeated benefits; UI should mark them as redundant or disallow construction after their sole permanent capability has been unlocked (choose the latter for guilds with no local function, and document it). Walls visually connect where adjacent. All buildings are passive: no automatic attacks. Fort recruitment follows the same adjacent spawn rules as Barracks.

Organize building menus into intuitive icon groups (basic economy, industry, infrastructure, military/defense, maritime, commercial/victory). A simple visual ordering by development level is useful, but do not impose an additional tier/era unlock. Show locked options with clear tooltip prerequisites and costs. Let players specialize independently in agriculture, industry, naval expansion, or commerce.

## 7. Workers and bridges

Keep existing terrain work on the worker's own tile except bridges. Work consumes remaining actions, requires the worker to remain in place, prevents boarding/moving while active, and completes at the beginning of the owner's appropriate future turn. Canceling or killing the worker cancels unfinished work; spent materials are not refunded. Show work-in-progress and remaining turns.

| Action | Required capability | Cost | Duration |
|---|---|---|---:|
| Grassland → farmland | Agricultural Center | 2 wood | 3 turns |
| Grassland → forest | Engineering Guild | Free | 2 turns |
| Forest → grassland | None | Free | 1 turn |
| Farmland → grassland | None | Free | 1 turn |
| Build bridge on adjacent water | Engineering Guild | 3 planks + 1 tool | 2 turns |

Workers cannot modify landmarks, mountain terrain, building tiles or occupied target tiles (except their own tile for ordinary terraforming).

### Bridge implementation

A bridge is a persistent terrain improvement on a water tile, **not a building or unit**. Store underlying terrain as water and add a bridge flag/improvement. Do not replace water with grassland. A bridge does not create an additional occupant slot.

- Worker stands on traversable land or a completed bridge and selects an orthogonally adjacent visible, unoccupied water tile without a bridge or pending bridge project.
- Pay cost on start, lock worker's actions for two turns. Mark target as a pending terrain project; no second project can target that cell.
- On completion, create bridge if the worker/project still exists. Naval units can cross a pending project tile; if a ship occupies the target at completion, it remains a legal occupant because a completed bridge remains water. Do not create a second occupant.
- Ground units may move across completed bridges at movement cost 1. Ships can still travel through bridge tiles at normal water cost 1. Ground and naval units share the single occupancy slot and cannot pass through an occupied bridge tile.
- Workers can move onto a completed bridge and extend it across multiple water cells. No ordinary building construction on bridge tiles.
- Fishery eligibility is unchanged by bridges. Water adjacency for coastal buildings uses underlying water, including bridges.
- Bridges cannot be attacked, demolished or destroyed in this version. Do not add collapse/drowning rules.
- Render a clear connected bridge sprite or procedural asset oriented according to adjacent bridge/land connectivity. Show construction target and progress without clutter.

## 8. Unit roster and land combat

| Unit | HP | Movement | Attack | Range | Cost | Recruit at |
|---|---:|---:|---|---:|---|---|
| Worker | 2 | 2 | None | — | 4 food | HQ |
| Fighter | 4 | 2 | 2 damage to units only | 1 | 10 food + 2 wood | Barracks, Fort |
| Siege engine | 3 | 1 | 4 damage to buildings only | 2 | 8 wood + 3 metal + 4 food | Workshop |
| Ground transport | 3 | 5 | None | — | 6 wood + 2 metal + 2 planks + 4 food | Workshop |
| Scout | 2 | 3 | None | — | 6 food + 2 wood | HQ |
| Transport ship | 4 | 5 | None | — | 8 planks + 3 textile + 2 food | Shipyard |
| Warship | 5 | 3 | Unit-only area damage | 3 | 10 planks + 4 textile + 3 equipment + 4 food | Shipyard |

Land movement: grassland/farmland/bridge cost 1, forest cost 2, mountains impassable except unlocked Scouts. Water is impassable for land units unless bridged. Naval movement: water (including bridged water) cost 1; all land terrain impassable. All units respect occupancy. Preserve multiple movement commands within a movement allowance, weighted pathfinding, one attack per turn, and attacks consuming remaining movement.

Fighters can attack any orthogonally adjacent enemy unit, including a ship adjacent to the shore or bridge (keep the simple anti-unit rule). They cannot damage buildings. Only a surviving defending fighter whose owner has completed Training Grounds counterattacks, for 2 damage, against an adjacent attacking fighter. No counterattack against bombardment. Siege engines can attack visible buildings at Manhattan distance 2, without raycast/line-of-sight restrictions; no unit damage or splash damage. No other unit can damage buildings. Attack previews remain deterministic and show all currently known consequences.

## 9. Naval units and transport

Shipyard must be built on a visible eligible coastal grassland tile orthogonally adjacent to water. Both ships use the existing selected-spawn workflow, but their legal spawn positions are adjacent empty water tiles, including bridge tiles if unoccupied. Pending ship orders follow the same re-selection rules as land recruits. Ships may not travel over land, even via a shipyard.

### Transport mechanics

Reuse the existing transport entity, passenger storage and load/unload commands for both transports. Ground transport capacity remains 3; transport ship capacity is 4. Both can carry workers, fighters, siege engines and scouts. No transport nesting and no ship passengers. Warships have no passenger capacity.

A ground unit with remaining movement can board an adjacent friendly transport; for a ship this means a ground unit on traversable land/bridge orthogonally adjacent to the ship. Loading consumes the passenger's remaining actions; working workers cannot board. Unload only onto adjacent visible empty tiles traversable by the passenger, neither building nor unit. Unloaded units cannot act until their next owner turn. Loading/unloading do not consume transport movement, preserving the existing rule. Transport destruction destroys every passenger; list casualties where visible and do not reveal hidden passengers to opponents unless already known by game rules. A transport's own movement allowance is unchanged by its passengers. No attacks or counterattacks for either transport.

### Warship bombardment — strict anti-unit specialization

Warships are expensive mobile naval anti-unit weapons. They may attack naval and ground units within range, including units on coastal land. They **never damage buildings**, including walls, shipyards, headquarters and monuments. This is absolute: no direct damage, splash damage, terrain destruction or incidental building damage from a warship. Siege engines remain the only anti-building weapon.

- One bombardment per owner turn, consumes remaining movement.
- Choose a currently visible enemy unit as the target center, Manhattan distance at most 3. No blind firing or targeting a building.
- Deal 2 HP damage to the central unit and 1 HP damage to every unit on the four orthogonally adjacent cells, regardless of ownership. Friendly fire is intentional, including the attacking ship itself if it lies within the splash area. No diagonal splash.
- Splash may affect a unit not visible to the attacker; the engine resolves it using actual state, but UI previews, notifications and animations may only reveal observable consequences. Never reveal hidden victims, positions or HP to the attacking player. If necessary show unknown splash outcomes rather than a false exact preview.
- Calculate damage simultaneously; no order-dependent damage, retaliation or cascading explosions. Destroy zero-HP units and all passengers of destroyed transports after applying damage. Surviving units retain remaining HP. Do not separately damage passengers inside a surviving transport.
- Ignore buildings entirely even if they occupy a splash tile. Buildings cannot be selected as primary bombardment targets. No terrain/improvement damage.
- Show a clear cross-shaped preview, with distinct center/splash values and a warning icon on any known friendly unit in the footprint. Confirm before executing. No dice rolls.

## 10. Marketplace and permanent trade licenses

Fix/verify the trading allowance: **three exchange batches per completed market per owner turn**, not three for the entire game. Reset at the beginning of each owner turn. Multiple markets increase the player's total trading capacity; track allowances per building. Both buying and selling spend one batch per recipe execution. If offering a quantity selector, consume the corresponding number of batches. No automatic exchanges.

Basic trading is available immediately at a completed Market. Gold is the exchange medium. Buying always has a worse exchange rate than selling to prevent arbitrage.

| Resource | Sell batch | Buy batch | Required license |
|---|---|---|---|
| Wood | 4 wood → 1 gold | 1 gold → 2 wood | None |
| Food | 4 food → 1 gold | 1 gold → 2 food | None |
| Ore | 3 ore → 1 gold | 1 gold → 1 ore | None |
| Planks | 3 planks → 1 gold | 1 gold → 1 plank | Timber |
| Bricks | 3 bricks → 1 gold | 1 gold → 1 brick | Masonry |
| Metal | 2 metal → 1 gold | 2 gold → 1 metal | Metal |
| Textile | 2 textile → 1 gold | 2 gold → 1 textile | Textile |
| Tools | 1 tool → 1 gold | 3 gold → 1 tool | Industrial |
| Equipment | 1 equipment → 1 gold | 4 gold → 1 equipment | Military |

| Permanent license | Gold cost | Prerequisite |
|---|---:|---|
| Timber | 4 | Market |
| Masonry | 4 | Market |
| Metal | 6 | Market |
| Textile | 6 | Market |
| Industrial | 10 | Market + permanent Merchants' Guild unlock |
| Military | 12 | Market + permanent Merchants' Guild unlock |

Purchase licenses manually via the Market UI, once per player, permanently unlocking both buy and sell of the corresponding resource for all current and future markets. Require a completed owned market to purchase. License purchase consumes gold but not an exchange batch; no refunds. Prevent repeat purchase. Display remaining batches as compact icons/numbers. Clearly show buy/sell direction, rates, requirements and license costs in long-press tooltips. Add engine tests ensuring no direct or multi-resource exchange cycle yields free resources/gold.

## 11. Map generation and map patterns

Retain deterministic generation and add 32×32 as an extra-large map option (if the existing menu has a different size scheme, preserve it and support equivalent sizes). Default remains 16×16. New-game options include map type and seed. Default map type is Random, selected deterministically from the seed.

| Map pattern | Target water coverage | Character |
|---|---|---|
| Continental | 5–15% | Mostly connected land, small lakes and coast |
| Lakes | 15–25% | Several coherent inland lakes |
| Great River | 10–20% | One or more coherent rivers creating strategic crossings |
| Archipelago | 40–55% | Multiple substantial islands and navigable channels |
| Inland Sea | 25–40% | Large connected central water body, coastal land |
| Highlands | 5–15% | Mountain-rich landscape with passes and bottlenecks |

Treat percentages as targets with reasonable tolerances, not exact quotas. Generate coherent land/water masses, not random single-cell noise. Water should be substantial enough for ships to be useful and for warships to maneuver. Bridges and sea transport must provide meaningful alternative routes. Avoid generating isolated unusable tiny puddles as the main naval opportunity.

Map generation must:

- Support all allowed player counts, with reasonably fair HQ locations and separation. Place starting workers on distinct legal adjacent cells. HQs and starting areas need accessible construction space and wood/ore opportunities.
- Keep natural farmland sparse (0–2% of land). Do not require natural farmland to start.
- For isolated starts, ensure sufficient local forest, ore, grassland, farmland potential and reachable coastline to establish the basic economy, create textile and build transport ships without relying on unreachable resources. Ensure relevant water bodies connect to destinations. Do not require an initial ground route between every HQ on naval map patterns; instead require a viable expansion route through bridges and/or ships. Land-only maps should retain reasonable land connectivity.
- Avoid unfair spawn layouts, unreachable landmarks, blocked start tiles, insufficient construction sites, and trivial single-player monopolies on all resources or landmarks.
- Use bounded generation retries with deterministic fallback layouts. Never hang on difficult combinations of seed, map type, map size and player count. Validate feasibility with connectivity checks and seeded tests.

## 12. Distributed landmarks and victory

Increase the total number of landmarks and make controlling all of them unnecessary.

| Map size | Landmark count | Required for territorial victory |
|---|---:|---:|
| 12×12 | 3 | 2 |
| 16×16 | 5 | 4 |
| 24×24 | 8 | 6 |
| 32×32 | 12 | 9 |

For other supported dimensions, interpolate sensibly and expose thresholds in config. Preserve at least three landmarks. Consider player count when validating fairness; on small multiplayer maps use balanced neutral/contested placement rather than promising every player an exclusive nearby landmark.

Placement: distribute landmarks across different regions, not a central cluster. Prefer a minimum pairwise spacing (suggestion: max(3, floor(map width / 4)) Manhattan tiles), minimum distance from HQs (suggestion: 3), and fair actual travel distances from each starting position. Use path/connectivity distance, considering plausible naval/bridge routes where land is disconnected. Do not place on mountains/water/bridges, occupied tiles or inaccessible islands. Allow bounded relaxation of spacing for constrained maps, but never stack landmarks. At least some landmarks should be contested rather than all favoring the same starting player. Record validation metrics for debugging/balance tests.

### Capture rules

- Only fighters whose owner has completed Training Grounds can capture landmarks. Scouts and all other units cannot capture them.
- A fighter must occupy a landmark continuously from the start of its capture until the beginning of that player's next turn (a full opponent-turn cycle). Mark capture progress; leaving, boarding, death or elimination interrupts and resets it. Capture completes only if the same eligible fighter remains there. Do not let two fighters combine interrupted capture attempts.
- Existing ownership persists until an enemy completes capture; an enemy standing on the tile starts contesting it but does not instantly change ownership. Once captured, ownership persists after the fighter leaves. A landmark does not block movement except through its current unit occupant. No buildings on landmarks.
- Visibility follows the per-player knowledge model. Current ownership shown only if visible or owned; explored enemy landmarks show last-known ownership. Aggregate victory progress may be public, but not hidden positions or detailed capture events.

### Landmark benefits

Each landmark has a fixed type shown by a recognizable icon. While owned, it provides the following benefit at the start of its owner's turn (tower visibility is continuous). Neutral landmarks have no benefit. Continue granting benefits during contested capture until ownership actually changes. Distribute types deterministically and fairly across regions; avoid a systematic resource advantage for one player.

| Landmark | Benefit |
|---|---|
| Ancient granary | +2 food per turn |
| Abandoned quarry | +2 ore per turn |
| Trading post | +1 gold per turn |
| Sacred grove | +2 wood per turn |
| Ancient tower | Radius 5 vision for owner |

### Victory conditions

Keep all three configurable win conditions and the existing elimination fallback/tie-breaking rules. Military: eliminate opposing HQs, with only siege engines capable of damaging HQs. Eliminated players' landmarks become neutral and their assets are removed. Economic: completed Great Monument survives for five consecutive complete rounds; destruction resets progress. Territorial: control at least the threshold in the table for five consecutive complete rounds. Start/restart countdown when threshold is reached; if it is ever lost, reset immediately, even if recovered before the next round boundary. Advance countdowns only on round boundaries for uninterrupted qualifying full rounds; do not count a partial round when a threshold/monument first becomes eligible. Keep progress visible in a compact scoreboard for every player. Never expose fogged coordinates through public victory alerts. Stop gameplay when a winner is established.

## 13. Turn order and persistence

Preserve existing round and turn model. At beginning of owner turn, deterministically:

1. Complete construction and permanently grant related capabilities.
2. Advance/complete worker projects and landmark captures.
3. Complete pending recruitment at explicitly chosen legal spawn tiles.
4. Recalculate extraction assignments and collect HQ, extraction and landmark income.
5. Execute enabled processing batches in dependency order.
6. Reset movement, attack/action flags, per-market exchanges and recruitment allowances, respecting working workers and other restrictions.
7. Refresh visibility, snapshots, notifications, victory status and available commands.
8. Reset camera to the default fit-to-screen view before handing control to the active player or starting bot animation.

At end of turn, clear undo history, evaluate immediate victory, save, and transfer control. Handle round boundaries and countdowns once per complete round. Preserve hot-seat privacy.

Version saves and include resource stocks, production flags, new building/unit types, bridges and pending projects, passengers, pending recruits, capabilities, trade licenses, landmark types/ownership/capture progress, visibility and last-known snapshots for every player, countdowns, map patterns and config, and any required deterministic seed/state. Persist after every successful command and undo; restore after browser/app suspension or restart. Ensure that a completed bot command cannot be replayed and double-apply its effects after a restart. Support existing JSON import/export and validate invariants on load.

Inspect legacy save schema and migrate where feasible. Preserve existing map layout, buildings, units, resources and historical landmark count for in-progress matches; do not regenerate or relocate their maps. Initialize new fields deterministically, infer permanent capabilities from completed prerequisite buildings, grandfather existing objects/terrain, and document changed rules affecting legacy matches. Use legacy territorial threshold where appropriate rather than inventing additional points mid-match. If safe migration is not possible, retain/export the original save and show a clear compatibility message; never silently delete it. New games must use all new rules. Update service worker/cache versions so existing installed PWAs actually receive the new assets while preserving local saves.

## 14. Mobile UI and graphics — icon-first, polished, readable

The UI is a major part of this update, not an optional final step. Make it feel like a polished small strategy game rather than an administrative dashboard or a debug prototype. Maintain mobile landscape, comfortable touch controls, large map area, fullscreen/standalone behavior and safe-area handling. Preserve pan and pinch-to-zoom; avoid browser page scrolling/selection and gesture conflicts inside gameplay.

### Visual direction

- Minimum persistent text, maximum expressive, stylish and recognizable icons. Use text mainly for numbers, brief notifications, important confirmations and on-demand explanations. Do not remove essential information to achieve minimalism.
- Use a coherent original illustrated board-game icon/sprite style: hand-drawn feel, slightly irregular dark outlines, distinctive silhouettes, simple angular shapes, limited harmonious colors and restrained highlights. Consistent visual language across terrain, resources, buildings, units, abilities, buttons, victory progress and statuses. Keep current good visual assets where compatible and improve/extend them rather than unnecessarily replacing everything.
- Avoid using generic emoji or mismatched random icon packs as final game assets. Use lightweight local SVG/Canvas artwork or existing local sprites; no external image APIs, network assets or heavyweight graphics libraries.
- Make units/buildings identifiable at small zoom; use ownership borders/banners and shape differences, not color alone. Clear terrain textures, compact HP/movement indicators, pending construction/work overlays, and visually distinct grey remembered vs dark unknown fog.
- Keep controls usable at roughly 44 CSS px touch-target size where possible; use compact scrolling trays rather than crowding many tiny controls. Ensure adequate contrast and visual feedback for pressed, selected, disabled, locked and available states.

### Layout and interaction

- Compact top HUD: resource icons with stock numbers and projected per-turn net changes. Fit ten resources responsively (wrap/compact grouping or expandable tray without forcing map obstruction). A long press reveals full name, production/consumption and uses. Show current player, round and victory progress as compact icons/numbers.
- Contextual icon action tray: select a tile, unit or building to see relevant actions. Group construction options by function; show building icons, resource cost icons/numbers, locked/disabled markers, previews and prerequisite hints on demand. Avoid giant permanent side panels.
- Always easy to reach: End Turn, Next Available Unit, Undo, fit-map/reset camera and pause/menu. Undo is disabled with an explanation when not legal.
- Show selected tile, movement reach/path, attacks and splash, assigned resource tiles, build placement, recruitment spawn options, transport loading/unloading, capture progress and terrain work with distinct outlines/overlays. Do not leak hidden information.
- Provide clear confirmations for destructive demolition, expensive irreversible commands and friendly-fire bombardment where needed. Keep normal movement responsive and low-friction. Use subtle short animations and feedback, not long cinematic delays.

### Universal long-press tooltips — explicit requirement

**Every meaningful map cell, icon, button, status indicator and UI object must have an informative long-press tooltip**, including disabled and locked actions. This includes terrain, units, buildings, bridges, landmarks, fogged cells, resource icons, HP, movement, production, pending actions, capabilities, trade licenses, construction choices, menu controls, victory counters, Undo and other action buttons. Decorative artwork without independent meaning can inherit its containing element's tooltip; do not leave interactive/informational objects unexplained.

- Implement a shared tooltip/inspection mechanism across Canvas map hit-testing and DOM controls. Use approximately 450–550 ms hold duration, with movement tolerance (e.g. 8–12 CSS px). Cancel on drag, pinch, pointer cancellation or context change. A successful long press must not also trigger the normal tap action. Handle touch and mouse; prevent unwanted native context menus only in game controls/map. Support keyboard focus/help or equivalent accessible labels where feasible.
- Tooltips appear near the target but clamp to safe viewport bounds, remain readable, and dismiss on outside tap, explicit close or context change. Allow scrolling within longer tooltips without moving the map. Do not let tooltips obstruct essential game interactions.
- Map tooltip contains terrain name, movement cost, visible occupants, ownership, relevant production/capture/work information and contextual restrictions as appropriate. For unexplored cells show only Unknown; for remembered cells show explicitly last-known information, not actual current state. Enemy information must respect fog.
- Object tooltip contains name, purpose, cost, HP, movement, range, damage, resource input/output, remaining allowances or unlock prerequisites as relevant. For disabled buttons give a concrete reason (insufficient resources, missing capability, no valid spawn, etc.) without revealing hidden enemy state. Buttons must have a tooltip even when they cannot be clicked; use a wrapper/hit target if necessary.
- Long press is supplementary; basic game play must still be understandable from icons, previews, short text where necessary and a concise How to Play screen. Include an icon legend/help screen.

## 15. One-step Undo

Add a prominent compact Undo button (curved-back-arrow icon) for the **single most recent successful human action within the current turn**. Interpret “last move” as a single atomic player command, not the entire turn or a multi-level history. Include movement, attack, construction, recruitment, trading, terrain work and transport actions when eligible. Each successful action replaces the previous undo snapshot. A failed command or merely selecting a tile is not a new successful action.

- Restore the exact authoritative pre-command state atomically: resources, units, movement/action flags, deaths, passengers, buildings, terrain/projects, pending orders, trade allowances, unlocks, capture/victory state, PRNG state, visibility snapshots and all dependent derived state. Recompute UI/overlays; do not manually reverse individual fields ad hoc.
- Only active human player can undo their own most recent command, once. Clear the snapshot after undo; no undo chain and no redo. Never undo automatic turn-start production, another player's/bot's actions, end-turn/handover, or an already terminal match.
- Fog protection: if the last action disclosed previously unknown or changed enemy/terrain information (including along a movement path or via attack), do not permit undo of that action. Compare observation events, not just final visibility, so briefly revealed cells cannot be exploited. Moving back to a previously observed area with unchanged information may be undone. In fog-disabled mode this restriction is unnecessary. Explain disabled state in tooltip; an ineligible latest action also replaces/clears the older undo snapshot.
- Restore saves consistently after undo and invalidate stale command previews. Persist the one-step snapshot safely if feasible; if not, explicitly clear undo on app reload and document that restriction. Do not implement undo across turn changes. Keep memory use appropriate for 32×32 maps.

## 16. Show bot moves and reset camera every turn

Bot turns must be observable rather than silently executing the entire turn and presenting the result. Add a lightweight sequential presentation layer around existing deterministic bot commands; do not make rules depend on rendering or animation timing.

- Show the active bot color/name and turn indicator. Animate visible unit movements along their paths, attacks, destruction, recruitment, construction, terrain work and capture changes with brief understandable highlights. Show visible affected cells and compact action icons; do not flood screen with text. Keep map state updated after each command.
- In fog-enabled games, bot presentation must use the observing human player's visibility, not the bot's private knowledge or omniscient state. Render only observable path segments/actions/results; skip hidden actions quickly, never pan/zoom to hidden units, show no hidden coordinates in notifications, and don't reveal hidden enemy economy. Update observer vision/snapshots as the actual state changes. In hot-seat/mixed games use the last active human observer during bot turns, then a private handover to the next human. Bot-only spectator mode can use an explicit omniscient view for debugging. Fog-disabled matches may show all bot actions.
- Default animation speed should be brisk (suggestion: 80–150 ms per visible movement step, 200–350 ms for an attack/build highlight), with speed choices Normal/Fast/Instant or a skip-animation control. Skip only presentation, never actual commands or legality. Hidden actions run immediately. Do not add a delay to every bot calculation or make players watch long chains of trivial actions. Prevent human game commands during a bot turn; allow safe viewing, settings and animation speed changes.
- Yield to UI between animation steps/actions. Keep bot computation bounded and responsive on mobile. Handle app suspension and save/resume without duplicated actions, stale animations or partially applied transactions. Provide an instant headless mode for simulations/tests.
- **At the start of every new player turn**, including bots and humans, reset map camera to its canonical centered fit-to-screen scale. Fit the full map inside the available gameplay viewport (excluding HUD and panels/safe areas), preserving aspect ratio. Recalculate for current viewport size/orientation; do not hardcode a zoom factor. Clear previous selection/transient overlays. Apply after the handover screen for human turns so the visible board starts in its default view. Do not force camera reset after every action; allow normal pan and zoom during the turn. Provide a manual fit-map button as well.

## 17. Bots: new capabilities and honest fog-aware planning

Extend existing weighted/rule-based bots rather than replacing them with LLMs, machine learning or costly exhaustive search. Bots must use the same commands, costs, unlocks, visibility, spawn choices, movement and market allowances as humans.

Update priorities to:

- Establish wood/ore economy and a viable food source early. Recognize low food and zero farmland; build Agricultural Center, recruit workers, create farmland or use fisheries. Avoid spending all resources on unnecessary workers or production buildings.
- Use scouts from HQ to explore useful frontier cells, discover resources, landmarks, enemy positions and remote construction sites. Use remembered terrain for planning without inspecting hidden current state.
- Construct economically useful extractors/processors, enable/disable production when inputs are scarce, prioritize needed intermediate resources, avoid circular/dead-end plans, and save for targeted unlocks.
- Learn Training Grounds before deliberately capturing landmarks; choose attainable landmarks, hold them for capture, protect useful territory and consider economic benefits. Develop appropriate permanent capabilities instead of constructing redundant guilds.
- Use fighters for unit combat, siege engines against buildings, walls/forts for defense. Account for unlocked counterattack and enemy attack previews only using known information.
- Consider basic trading and licenses where helpful, with realistic reserves and no arbitrage. Pursue a viable chosen victory condition rather than blindly building everything.
- Support at least basic bridge and ship use: recognize disconnected targets, build coastal economy/shipyard where useful, choose water spawn tiles, load ground units on transports, move to reachable coast and unload legally. Use warships against visible enemy units, avoid damaging own units unnecessarily, never target buildings. Advanced naval tactics can remain simple, but bots must not be stranded indefinitely on island starts because they ignore water mechanics.
- Reuse existing transport/pathfinding logic and adapt it to movement modes, mountain unlocks and bridges. Use bounded action budgets and deterministic tie-breaks. No infinite retries on impossible actions or hidden blockers.

Maintain separate simulation and animation modes. Add automated bot-vs-bot runs covering different map types, seeds, sizes and player counts; assert legality, turn completion and basic economic progression. A simple bot is acceptable, but crashes, endless loops, illegal moves, hidden-information cheating and consistently stalled island economies are not.

## 18. Architecture and automated testing

Extend existing modules and types rather than duplicate rule implementations. Add or adapt commands such as ToggleProduction, PurchaseTradeLicense, TradeResource(direction, resource, batches, marketId), StartBridgeConstruction(workerId, target), AttackArea(warshipId, target), and UndoLastAction as appropriate to the existing architecture. Reuse shared capability checks, occupancy validators, movement modes, production engine, transport logic, visibility model and view-projection layer. Ensure that all map-rendering and tooltip data goes through the active observer's projection. Keep bot planning isolated from authoritative hidden state; only the trusted command executor validates against full state. Use stable IDs, serializable configuration, deterministic ordering and atomic state mutations.

Add tests for at least:

- Per-player visibility, radius calculations, incremental movement reveals, grey snapshots staying stale after hidden changes, hidden enemy units absent, building/landmark vision, loaded passengers and hot-seat isolation.
- Fog-safe previews, tooltips, bot actions and notifications; blocked hidden paths, hidden construction rejection, hidden splash results.
- Scout available on turn one, shared HQ recruitment allowance, mountain traversal forbidden before unlock and allowed afterward, permanent unlocks surviving demolition, all affected existing units gaining capabilities.
- New extraction recipes and exclusive farm/weaver assignment; production batch order, starvation, pause/resume, no negative stocks; food bootstrap from zero natural farmland; all resources have direct uses and no unreachable prerequisite chains.
- Capability-gated construction and terrain work, counterattacks gated correctly, no building/unit overlap, explicit adjacent spawn for land and water units, blocked pending recruits and replacement spawn selection.
- Bridge construction from shore and bridge, multi-cell extension, invalid targets, cancellation/death, single occupancy, naval/ground traversal, fishery behavior.
- Both transport types and capacity, no nesting, boarding/unloading constraints, passenger destruction, no passenger vision. Warship center/splash damage, friendly fire, hidden collateral, simultaneous deaths, absolutely zero building damage, siege-only building attacks.
- Per-market exchange counters reset per owner turn, multiple markets, basic buy/sell, permanent license costs and prerequisites, invalid trades, no arbitrage.
- Seeded map determinism, water patterns, sparse farmland, fair starts, viable island economy, distributed landmark counts/spacing, capture interruption, resource benefits, fogged ownership and victory reset/countdown behavior.
- Undo exact round-trip restoration for supported commands, only one command, invalidation on later action/end-turn/bot/victory, fog reveal restriction, persistence. Include state equality and occupancy assertions.
- Bot legal behavior and bounded termination, meaningful economic progress, boat/bridge usage, action playback observer filtering, fast/skip mode, save/resume during bot turns.
- Long-press tooltips for canvas/DOM/disabled controls, long press not triggering taps, drag/pinch cancellation, fog-safe contents; default fit camera at each new turn, viewport resize, usable layout at representative phone resolutions.
- Save migration, versioned round trip, legacy save protection, offline PWA/service worker build and persistence.

Use the existing test framework or a lightweight Termux-compatible alternative. Run all old and new tests, type checks and production build. Exercise the game locally on mobile if environment allows; distinguish actual browser/device testing from simulated or code-only checks. Do not claim tests were run if they were not.

## 19. Implementation order and acceptance criteria

Implement incrementally, maintaining a playable and testable build after each phase. Suggested sequence:

1. Inspect baseline and define config/schema extensions, save migration and regression tests.
2. Fog projection, scout, watchtower, fog-safe UI/AI foundation.
3. Resource chains, food balance, production toggles, infrastructure/capability unlocks and marketplace licenses.
4. Water buildings, bridges, ships, area combat, transport extension.
5. Map types, balanced generation, distributed landmarks and territorial victory changes.
6. Bots for new systems, observed action playback, one-step undo and turn-start fit camera.
7. Icon-first visual polish and universal long-press tooltip coverage across all UI, final regression/balance testing, PWA update and documentation.

Keep UI and engine connected throughout implementation; do not create disconnected placeholder features. Run tests at every phase. Use small logical changes/commits if the current workflow supports them. Do not stop after writing a plan or scaffolding. Complete as much of the specification as possible within the current coding session; if a genuine environment blocker prevents a feature, document exactly what remains, preserve the working application and do not claim completion.

The expanded game must let a player start a new match, recruit scouts immediately, explore with real fog of war, establish a food/wood/ore economy, develop processed/combined resources, unlock new capabilities through infrastructure, trade with permanent licenses, build bridges, use both ship types, capture useful distributed landmarks, fight and win through any enabled victory path. It must remain fully playable offline on Android, with bots that visibly act without leaking fogged information, a default fit-to-screen camera at each new turn, one-step undo and stylish icon-first controls with comprehensive long-press help.

At the end, provide a concise implementation summary, updated rules/configuration docs, Termux commands, tests actually executed and their results, migration notes, balance changes, deviations/assumptions, known issues and features genuinely not completed. Preserve the existing repository and deployment workflow. Do not publish/deploy automatically unless the repository instructions or user explicitly authorize it.
