# Codex Prompt — Strategic Specialization and Tactical Warfare Expansion (v3)

## 1. Objective and development constraints

Extend the existing playable Android-first turn-based strategy game. Do not rewrite it or start a new project. The current game is enjoyable because the player starts with very few capabilities and gradually develops an economy, unlocks buildings and gains new abilities. Preserve that feeling and the existing working mechanics, presentation and saves wherever possible.

This update has two main goals:

1. Make different development strategies genuinely competitive. Geography and rare natural resources should encourage exploration, specialization, trade, early aggression, defensive development and advanced engineering rather than one universally optimal build order.
2. Make battles depend on unit composition, positioning, special abilities and infrastructure instead of simply producing more fighters. Advanced units should be substantially stronger in the situations they are designed for, not merely higher-stat copies of basic units. Keep combat understandable and deterministic, and avoid turning every battle into an Into the Breach-style tactical puzzle.

Development takes place through Codex on Android in Termux. Preserve the existing TypeScript/Vite/Canvas/HTML/CSS/PWA stack or the equivalent stack already in the repository. No backend, desktop-only tools, local Android SDK/Gradle requirements, heavy dependencies, or remote assets. Preserve offline play, hot seat, human/bot configurations, local saves, JSON import/export, and existing build/deployment workflow.

Before implementation, inspect the actual repository, current data/config, game engine, UI, tests, save schema and README. Run baseline tests if feasible. This document is a delta specification and supersedes previous prompts wherever they conflict; all unrelated existing mechanics remain unchanged. The actual implementation has not been inspected by the author of this prompt. Numerical values explicitly proposed below are initial configurable balance defaults, not measured balance results. Document any necessary deviations; do not silently omit requested functionality.

## 2. Core rules and explicit non-goals

- Retain square grid, orthogonal adjacency, Manhattan distance, deterministic commands and seeded map generation.
- At most one independently positioned unit OR one building on a tile, never both. Buildings of either side block movement. No unit stacking. Transport passengers have no map position. Landmarks, bridges and deployable terrain improvements do not occupy the independent unit/building slot.
- Retain selected adjacent spawn tiles, paid pending recruitment, construction completion timing, global resource pools, one-step undo, permanent infrastructure unlocks, existing turn structure, camera fit at each new turn, fog-aware bot animations and universal long-press tooltips.
- No alternative recipes for construction or recruitment: one fixed recipe per item. Different buildings and branches can have different resource dependencies. Wood remains an important basic resource; do not remove its bottleneck merely to make strategies different.
- No outposts, territory-based construction restriction, supply lines, physical delivery, predefined factions, formal technology tree, research currency, magic, random combat, push, pull, collision damage, mind control or grappler unit.
- Retain the current ability to build remotely on eligible visible cells subject to existing enemy-building exclusion and placement rules. The terrain eligibility changes below are the only new geographic construction restriction.
- No explosive contact mines: replace that proposed mechanic with delayed bombs. No direct attack for Bombardiers. No overwatch or automatic firing for Sentinels.
- Retain one Great Monument and the existing military/territorial/economic victory modes. Do not add alternate Great Projects.

## 3. Terrain and geography

Add Desert and Swamp as actual terrain types, not invisible soil fertility modifiers. Preserve Grassland, Forest, Farmland, Mountain and Water. Use visually coherent biomes/clusters in procedural generation, with varied terrain composition between maps. Do not implement hidden fertility numbers or forest maturation in this update.

| Terrain | Ground movement cost | Ordinary building placement | Purpose |
|---|---:|---|---|
| Grassland | 1 | Yes | Normal development, terraforming, oil/spice deposits |
| Forest | 2 | No | Wood, herbs, defensive cover |
| Farmland | 1 | No | Food, textile |
| Desert | 1 | Yes | Dry construction sites and oil deposits; cannot farm normally |
| Swamp | 3 | No | Herbs, slow movement |
| Mountain | Impassable except unlocked Scouts (cost 1) | No | Ore, crystals, tungsten |
| Water | Naval only (cost 1); bridge allows ground cost 1 | No | Fishery, pearls, ships |

For movement costs exceeding a unit's full allowance (e.g. a Fighter entering swamp), allow a single adjacent entry from full movement, consuming its entire allowance and ending movement. Never allow this when it has already moved. This keeps swamps costly but traversable, including for slow units. Implement this in authoritative pathfinding and previews, not just UI. Ships and mountain exceptions remain as before.

Allow existing grassland/farmland/forest transformations with their current prerequisites, costs and durations. No conversion of desert or swamp into grassland, no mountain/water terraforming except the existing bridge mechanic. Workers cannot create, relocate or duplicate rare deposits. For this version, disallow ordinary terraforming of tiles containing rare deposits; explain the restriction in tooltips. Bridges preserve underlying water and may coexist with a pearl deposit; bridges do not erase it. Do not permit a regular building directly over a rare deposit, so the deposit cannot be accidentally consumed by construction.

Allow ordinary construction on desert as on grassland (subject to visibility, occupancy and other current rules). Coastal structures can be built on eligible grassland or desert adjacent to water. Extractors are still built adjacent to their source tiles, not on them. Swamps are not building sites; herb extractors can be built on nearby eligible land.

### Simple terrain defense

- Forest reduces incoming ordinary direct attack damage to a unit by 1, minimum 1.
- A Scout standing on a mountain has the same defensive bonus.
- Apply to Fighter strikes/counterattacks, Ballista shots, Sentinel shots and the primary direct portion of Warship attacks. Splash, timed bombs, mechanical traps and statuses ignore terrain defense. Buildings never receive a terrain cover bonus.
- No other terrain bonuses, armor calculations or complex combat multipliers for now. Store these rules in config and show them in terrain/attack tooltips.

## 4. Resources — preserve the basics, add rare specializations

Keep the existing ten resources and production chains: Wood, Food, Ore, Planks, Bricks, Metal, Textile, Tools, Equipment and Gold. Preserve existing food scarcity, scarce natural farmland, renewable resources, spatial adjacency and togglable processing. Do not rebalance the entire original economy unnecessarily.

Add six rare strategic raw resources. These are natural deposit overlays with distinct icons, not additional terrain types. No Stone resource: Tungsten replaces the proposed rare stone resource; existing Stone Wall may keep its name and ordinary brick/ore recipe.

| Strategic resource | Eligible deposit terrain | Strategic branch | Main opportunities |
|---|---|---|---|
| Crystals | Mountain | Precision engineering | Precision instruments, Sentinel |
| Oil | Desert, grassland | Demolition | Munitions, Bombardier, timed bombs |
| Spices | Grassland | Commerce | Luxury goods, trading infrastructure |
| Tungsten | Mountain | Defense | Guardian, reinforced alloy, Ballista Tower |
| Herbs | Forest, swamp | Battlefield support | Medicine, Apothecary, Field Hospital |
| Pearls | Coastal water | Maritime commerce | Jewelry, commercial harbor |

Each tile has at most one rare deposit. Deposits are renewable, not depleted. Rare deposits are revealed with terrain exploration and remembered under fog. Each produces 1 resource per assigned adjacent tile per owner turn through its specific extractor. Preserve the existing exclusive extraction assignment principle across ordinary and rare extractors (including Mine vs Crystal/Tungsten extractor, Fishery vs Pearl collector, Lumber Mill vs Herb garden); deterministic existing construction priority wins. This is a deliberate default to make use of valuable tiles a choice. Show supply assignments and conflicts without leaking hidden information.

### Rare resource map generation

| Map size | Target total rare deposit tiles |
|---|---:|
| 12×12 | 6–10 |
| 16×16 | 10–16 |
| 24×24 | 18–28 |
| 32×32 | 30–45 |

Interpolate for other supported sizes. Not every resource needs to occur on every map. Deposits should be irregularly distributed, with occasional small clusters, and not all concentrated around headquarters or at the center. Ensure each player has a reasonably reachable promising specialization opportunity, but not necessarily the same resource. Place additional valuable deposits in remote/contested regions and on islands where appropriate. No single starting player should trivially control all rare opportunities.

Preserve the existing map patterns, navigability and fair start guarantees. Ensure basic forest/ore/farmable terrain or fishing potential remain adequate for every start. Desert/swamp generation must not strand players or make basic development impossible. Coastal pearl deposits require adjacent buildable coastal land. Rare deposits must have feasible adjacent extractor sites, even if those sites need ordinary clearing. Use bounded retries and deterministic fallback; test many seeds, sizes and player counts. Fairness uses practical travel distance rather than only Manhattan distance, including unlocked Scout mountain movement and plausible bridges/ships. Keep natural farmland sparse (existing target 0–2%).

### New extractors

Initial fixed recipes and HP; adjust with documented playtesting only.

| Building | Cost | HP | Production |
|---|---|---:|---|
| Crystal Mine | 8 wood + 3 ore | 4 | 1 Crystal per assigned deposit |
| Oil Well | 8 wood + 2 ore | 4 | 1 Oil per assigned deposit |
| Spice Garden | 6 wood + 2 food | 4 | 1 Spice per assigned deposit |
| Tungsten Mine | 8 wood + 4 ore | 4 | 1 Tungsten per assigned deposit |
| Herb Garden | 6 wood + 2 food | 4 | 1 Herb per assigned deposit |
| Pearl Collector | 8 wood + 2 ore | 4 | 1 Pearl per assigned deposit; coastal |

All six extractors are available from the beginning without rare-resource or advanced-building prerequisites. Require at least one adjacent matching deposit known and currently visible to the player when placing the extractor; assignment rules may still limit actual output. They cannot create deposits. They should be affordable enough that early exploration pays off.

## 5. Six advanced manufactured resources and independent development branches

Add six processed resources, bringing the total to 22 (10 existing + 6 raw strategic + 6 advanced manufactured). Keep names and IDs consistent across UI, saves, bots, recipes and tests. All resources must have at least one direct unit, building or action cost as well as being usable for their production/trade purposes.

| Processing building | Input per batch | Output per batch | Fixed building cost | HP |
|---|---|---|---|---:|
| Precision Workshop | 1 Crystal + 1 Metal | 1 Precision Instrument | 8 wood + 3 tools + 2 crystals | 6 |
| Oil Refinery | 1 Oil + 2 Ore | 1 Munition | 8 wood + 3 metal + 2 oil | 5 |
| Luxury Workshop | 1 Spice + 1 Textile | 1 Luxury Good | 8 wood + 3 planks + 2 spices | 5 |
| Alloy Forge | 1 Tungsten + 1 Metal | 1 Reinforced Alloy | 8 wood + 3 metal + 2 tungsten | 6 |
| Apothecary's Guild | 1 Herb + 2 Food | 1 Medicine | 8 wood + 3 textile + 2 herbs | 5 |
| Jeweler | 1 Pearl + 1 Gold | 1 Jewelry | 6 wood + 2 tools + 2 pearls | 5 |

These are fictional game-resource recipes, not real manufacturing simulations. Use one automatic batch per completed enabled building per owner turn. Keep independent production toggles, starvation indicators and deterministic dependency ordering. Run these recipes after existing intermediate production; newly produced inputs can be consumed in later stages of that owner's production phase. Never consume partial batches or let stock go negative. Forecasts must use the same production logic with fog-safe information.

These branches are not mutually exclusive and do not require completing other strategic branches. Existing basic industrial chains remain useful. Do not create a circular prerequisite, require a building's own output to construct it, or require access to another rare resource to unlock a branch's primary unit/building. When a branch resource is absent, trade is a costly fallback.

### New permanent capabilities and local functions

| Completed prerequisite | Permanent capability / local function |
|---|---|
| Alloy Forge | Unlocks construction of Fortification Guild and Reinforced Wall; continues alloy production while present |
| Fortification Guild | Unlocks Guardian recruitment at Barracks/Fort and Ballista Tower construction |
| Engineering Guild (existing) | Existing unlocks plus Worker barricade placement, trap/bomb disarming and Trapper recruitment at Workshop |
| Precision Workshop | Enables Sentinel recruitment at that workshop and produces instruments |
| Oil Refinery | Unlocks Bombardier recruitment at Workshop; produces munitions |
| Apothecary's Guild | Enables Apothecary recruitment at that guild, Field Hospital construction; produces medicine |
| Luxury Workshop | Unlocks Commercial Exchange construction |
| Jeweler | Unlocks Commercial Harbor construction |
| Explorers' Guild (existing) | Mountain traversal AND landmark capture for all Scouts |
| Training Grounds (existing) | Fighter counterattacks only; remove landmark-capture capability |
| Merchants' Guild (existing) | Existing advanced trade + access to new trade licenses |

Permanent unlocks apply to current/future units; losing the original prerequisite does not erase learned capabilities. Local recruitment and production always require an operational building of the appropriate type. Multiple functions of a building may coexist, subject to normal independent per-turn allowances. Preserve all unrelated existing unlocks. Fortification Guild is a pure unlock building, so duplicate construction after learning its capabilities may be disallowed like other pure guilds.

Additional fixed building defaults:

| Building | Construction cost | HP | Function |
|---|---|---:|---|
| Fortification Guild | 8 wood + 4 bricks + 2 reinforced alloy | 6 | Unlock Guardian, Ballista Tower |
| Commercial Exchange | 8 planks + 4 luxury goods + 6 gold | 6 | Functions as a market with 5 exchange batches per owner turn; produces 1 gold per turn |
| Commercial Harbor | 8 planks + 3 jewelry + 3 pearls | 6 | Coastal; produces 2 gold per turn |
| Reinforced Wall | 3 bricks + 2 reinforced alloy | 18 | Passive movement blocker |
| Ballista Tower | 6 wood + 3 metal + 3 tungsten | 8 | Automatic defensive shot (section 8) |
| Field Hospital | 6 wood + 3 textile + 3 medicine | 6 | Organic-unit healing (section 8) |

Commercial Exchange and Commercial Harbor are proposed concrete uses of the previously agreed commercial specializations; keep them simple, with no separate economic victory project or physical trading routes. Ordinary Market remains accessible with basic resources and existing base rates. Commercial Exchange shares normal market licenses; no extra per-exchange price discount in this iteration. Commercial Harbor is not a shipyard or recruitment building.

### Early aggression and accessible exploration

A military rush must be able to threaten buildings before a full industrial economy. Use a single fixed basic Siege Engine recipe of 14 wood + 6 ore + 4 food, and a single fixed Workshop recipe of 12 wood + 5 ore (replace old metal-dependent recipes rather than add alternatives). Preserve the current Siege Engine's HP, movement and building-only damage. Ground Transport may keep its existing processed-resource cost. These are suggested balancing decisions to enable the agreed early-aggression branch; if repository playtesting supports a different fixed basic recipe, document it.

Keep the Explorers' Guild relatively affordable, independent of all rare resources and advanced manufactured resources (suggest retaining 8 wood + 4 textile + 2 tools). An unarmed scout/transport territorial strategy must be possible without Barracks, Training Grounds or military research. Do not introduce any required rare-resource dependency for the Guild.

## 6. Trading and economic victory

Preserve the existing basic and intermediate resource trades, buy/sell directions, permanent licenses, market allowances and reset timing. Ordinary markets retain 3 exchange batches per owner turn; Commercial Exchanges have 5. All exchanges are between a resource and Gold, not player-to-player trading. Keep buying more expensive than selling and avoid profitable conversion cycles.

Add two permanent trade licenses, purchased at an operational Market or Commercial Exchange after unlocking the Merchants' Guild. These are deliberately expensive; exploration and domestic production must be much more efficient than importing rare resources.

| License | Cost | Unlocks |
|---|---:|---|
| Strategic Trade | 30 gold | Buying and selling all six rare raw resources |
| Specialized Goods Trade | 40 gold | Buying and selling all six advanced manufactured resources |

| Resource category | Sell batch | Buy batch |
|---|---|---|
| Each rare raw resource | 1 resource → 3 gold | 15 gold → 1 resource |
| Each advanced manufactured resource | 1 resource → 5 gold | 25 gold → 1 resource |

Every batch uses one exchange allowance. Licenses are permanent, purchased once per player, and do not consume exchange batches. License access does not require the Strategic Trade license to buy Specialized Goods Trade. Allow purchase even when that resource has no deposit on the current map. Imports are always available at these expensive fixed rates, subject to gold and exchange capacity. Do not add market inventory or price fluctuation. Retain the existing trading functionality, including purchases of resources not available locally.

Check for profitable resource-conversion loops, including processing inputs purchased at a market and outputs sold there. Ordinary production from natural extraction is intended to earn gold; a cycle using only imported inputs and selling outputs must not manufacture gold without consuming something else of value. Jewelry consumes 1 gold as specified above. If the current game's existing prices create exploitable loops, adjust only the affected rate with a documented reason. Keep the 15/25 gold purchase rates as initial targets.

### Great Monument — one comprehensive economic victory

Keep a single Great Monument, 16 HP (or current existing HP if changed in the prototype), with its existing five-consecutive-round survival requirement and announcement/progress rules. Replace its construction recipe with the following fixed cost. It deliberately requires every advanced manufactured resource, not direct basic or strategic raw resources.

| Resource | Required |
|---|---:|
| Planks | 25 |
| Bricks | 30 |
| Metal | 20 |
| Textile | 15 |
| Tools | 15 |
| Equipment | 10 |
| Precision Instruments | 8 |
| Munitions | 8 |
| Luxury Goods | 10 |
| Reinforced Alloy | 8 |
| Medicine | 8 |
| Jewelry | 8 |
| Gold | 50 |

No direct Wood, Food, Ore, Crystals, Oil, Spices, Tungsten, Herbs or Pearls costs. They are required indirectly through production. An economic winner must either establish multiple industries, explore and expand, or build a sufficiently strong trade economy to import missing products. Do not require all branch buildings to have been unlocked as an additional Monument prerequisite: possessing the required goods through trade is sufficient, subject to ordinary placement rules. The Monument must remain achievable even when some rare deposits are absent from the map. This expensive recipe is a balance starting point; test time-to-victory and document any adjustments, preserving the requirement for all advanced manufactured resources.

## 7. Unit roster, categories and general combat rules

Keep the original seven units. Add five new units, for a total of twelve. Remove all proposed Grappler functionality. No push, pull, collision, forced movement, mind control or stronger copies of existing units.

| Unit | Category | HP | Movement | Main ability |
|---|---|---:|---:|---|
| Worker | Organic | 2 | 2 | Existing terrain work, barricades, learned disarming |
| Scout | Organic | 2 | 3 | Exploration, trap detection, learned landmark capture and mountain travel |
| Fighter | Organic | 4 | 2 | Existing unit-only melee and learned counterattack |
| Siege Engine | Mechanical | 3 | 1 | Existing building-only damage |
| Ground Transport | Mechanical | 3 | 5 | Carry ground units |
| Transport Ship | Mechanical | 4 | 5 | Carry ground units across water |
| Warship | Mechanical | 5 | 3 | Existing unit-only splash damage, friendly fire |
| Guardian | Organic | 6 | 2 | Adjacent allied protection |
| Trapper | Organic | 3 | 2 | Immobilization and mechanical traps |
| Bombardier | Organic | 3 | 2 | Timed bomb placement and disarming; NO direct attack |
| Apothecary | Organic | 3 | 2 | Disable organic enemies or heal organic allies |
| Sentinel | Mechanical | 5 | 1 | Deployed directional long-range shot |

Preserve existing stats/costs for original units unless explicitly changed in this document. The values in the original-unit rows describe previous specifications; do not overwrite unrelated tested balancing changes. New unit recipes (one fixed recipe each):

| Unit | Recruitment building | Required capability | Cost |
|---|---|---|---|
| Guardian | Barracks or Fort | Fortification Guild | 10 food + 2 metal + 2 reinforced alloy |
| Trapper | Workshop | Engineering Guild | 7 food + 2 textile + 2 tools |
| Bombardier | Workshop | Oil Refinery | 8 food + 2 metal + 2 munitions |
| Apothecary | Apothecary's Guild | Operational guild | 8 food + 2 textile + 2 medicine |
| Sentinel | Precision Workshop | Operational workshop | 6 wood + 3 metal + 3 precision instruments + 2 equipment |

All new ground units use existing explicit adjacent empty-cell recruitment and paid pending orders. Ground transports and transport ships can carry the new ground units, including mechanical units such as Sentinels, subject to capacity, boarding rules and action allowances. Deployed Sentinels and units performing ongoing terrain work cannot board until they are undeployed or work is canceled/completed. Immobilized or disabled units cannot board or voluntarily unload; transport destruction still destroys passengers. Loaded passengers do not grant vision, use special abilities, protect allies or attack. Status durations advance normally while transported. No nested transports.

Only two unit categories: Organic and Mechanical. Mechanical units are immune to Apothecary disabling and cannot receive organic healing. All ground units (organic or mechanical) are vulnerable to Trapper immobilization and mechanical traps, unless an explicit rule below applies. Ships cannot be immobilized by Trappers or trigger land traps. Bombs, Sentinel shots, ordinary Fighter attacks, and Guardian protection may affect both categories as specified. Do not add mechanical repair in this update; it is a possible future feature.

All actions and reactions must be deterministic and enforced in the engine. A unit may move within its allowance then take at most one active special action or attack per owner turn; that action ends remaining movement. Preserve existing passive Fighter counterattack behavior. Newly added limited reactions (Guardian, Ballista) get one reaction charge per completed global round, initialized at creation/completion and reset once at round rollover, not on every player's turn. Status effects do not stack. Define expiration relative to the affected unit owner's turn, not an ambiguous global turn counter. Reactions are unavailable when fully disabled; immobilization only affects movement. Show the actual current statuses, charges, and abilities in the UI.

### Guardian — protection, no attack

A Guardian automatically intercepts the first eligible direct hostile attack targeting an orthogonally adjacent friendly unit in a round. This is one interception total per Guardian per round, not one per protected neighbor. It receives the attack damage instead of the original target. The original target takes zero direct damage from that attack. The Guardian cannot attack, counterattack or protect itself. It may protect both organic and mechanical friendly units, including ships adjacent to shore/bridge.

- If multiple eligible Guardians could intercept the same attack, select exactly one deterministically (stable unit ID/construction order); show which one in previews where known. Do not chain interception between Guardians. Guardians may themselves be protected by another Guardian when directly targeted, but damage redirected to a Guardian cannot be redirected again.
- Redirect ordinary Fighter strikes, Ballista Tower shots and Sentinel direct shots. Apply terrain cover to the actual recipient after redirection. If the Guardian intercepts a Fighter strike, the original target does not counterattack, because it was not hit; the Guardian cannot counterattack either. Counterattack damage itself is not intercepted, to avoid recursive reactions.
- Area attacks (Warships), timed bomb damage, mechanical traps and negative status effects bypass Guardian protection. Even the direct center of a Warship's area attack is part of the area effect for protection purposes. No effect on attacks against buildings.
- A fully disabled Guardian cannot intercept. A merely immobilized Guardian can intercept. A Guardian with no charge remaining or in a transport cannot protect anyone. No manual activation requirement.
- If interception kills the Guardian, remaining excess damage does not transfer back to the protected unit.

### Trapper — immobilization and deployment

Trapper has no ordinary direct damage attack. Its active immobilize ability targets one currently visible enemy ground unit at Manhattan distance at most 2. No line-of-sight raycast beyond visibility. Apply immobilization immediately, lasting through the end of the target owner's next turn. It cannot move, board a transport, or voluntarily disembark during this period, but can attack, perform non-movement abilities, protect, and otherwise act. A deployed Sentinel remains able to fire if merely immobilized. Ships are immune. Reapplying an active immobilization does not extend its expiration; reject a redundant action. It can also deploy or disarm mechanical traps as described below, instead of using its active immobilization ability that turn.

### Apothecary — disabling and healing

Choose one active ability per turn:

- Disable: target a visible organic enemy unit within Manhattan range 2. Immediately block all its actions, movement, counterattacks, protection, and other reactions through the end of its owner's next turn. Mechanical targets are immune. Cannot disable the same target on consecutive target-owner turns: after a disable expires, that unit must be immune to disabling through its next owner turn, then becomes eligible again. This restriction is per target, not per attacking Apothecary. Do not stack or refresh active disable. Show the immunity period in tooltips.
- Heal: restore 2 HP to one orthogonally adjacent friendly organic unit, capped at maximum HP. No resurrection or mechanical healing. Costs 1 Medicine as a proposed initial resource cost. Cannot heal a full-HP target. Healing does not remove statuses or restore actions.

No direct attack. Both abilities consume the Apothecary's remaining actions. A disabled worker's ongoing work pauses during its disabled owner turn rather than completing work while fully disabled; preserve project and resume afterwards. This is a proposed edge-case rule for consistency with disabled actions.

### Bombardier — delayed demolition only

Bombardier cannot attack directly, cannot fire ranged splash attacks, and cannot place contact explosive mines. Its only active special abilities are placing timed bombs and disarming bombs. It may disarm enemy bombs immediately from recruitment without learning a worker ability. Detailed bomb rules in section 9.

### Sentinel — directional, unlimited-range, manual firing

The Sentinel is an advanced mechanical precision weapon, not a mobile Ballista Tower. It must deploy on its own tile and select one orthogonal direction (North, East, South, West). Deployment consumes its active action and remaining movement. It cannot fire on the same turn it deploys. While deployed it cannot move or board transports. On subsequent owner turns choose one action: fire, change direction, or undeploy. Changing direction or undeploying consumes the action and all remaining movement; a unit cannot undeploy and immediately move that turn. No automatic shots, no overwatch or reaction fire for Sentinels.

The manual Fire command deals 5 base damage to the first enemy unit in its current directional line. There is NO maximum firing distance other than map bounds, obstructions and visibility. Follow tiles sequentially along the selected direction from the adjacent tile:

1. Every tile up to and including the target must be currently visible to the Sentinel's owner. Explored-but-grey and unexplored cells block the shot. Allied Scouts/buildings can supply this visibility; the Sentinel does not need its own personal vision of the distant target.
2. Any building, mountain tile, or friendly unit blocks the shot. A unit on a mountain tile cannot be targeted through the mountain obstruction. All other terrain (forest, swamp, desert, water, bridge) does not block the line unless occupied by a blocker. Traps, bombs and landmarks are not independent obstacles.
3. The first enemy unit on an unobstructed visible tile is the only eligible target. It stops the ray, so cannot shoot past it, even if it is destroyed by the shot. Can hit a ship on water; no building damage, piercing, splash or friendly fire.
4. If there is no eligible target, Fire is unavailable. Recalculate the line on execution, not just preview. Never disclose hidden objects or hidden terrain as a reason the shot is blocked.

Apply ordinary direct attack terrain cover and Guardian interception. Five damage should kill most ordinary full-health units, but a Guardian or cover-protected heavier unit can survive. No new damage bonuses or random criticals. Show deployment state and facing arrow on sprite, a clear directional firing-line overlay when selected, the first visible blocker, reachable target and actual expected damage/protection. The line preview must stop at the first fogged cell without inspecting what lies beyond it.

## 8. Defensive buildings and passive support

Ballista Tower, Field Hospital and Reinforced Wall are ordinary buildings constructed via the normal remote construction interface, not deployed by units. Use costs, prerequisites and HP from section 5. They occupy a tile, block all units, and can be destroyed by Siege Engines and timed bombs. Existing passive walls, watchtowers, forts and other buildings remain available according to current rules.

### Ballista Tower

Automatic defensive reaction, not manual firing. Range 2 Manhattan, all directions, 2 direct damage, one shot per round per operational tower. When an enemy unit moves from outside to inside its range, or enters a new tile inside its range on a later movement step, the tower may fire if its charge is available, the unit is visible to the tower owner, and it has not been destroyed. This means a unit beginning inside range can trigger a shot by moving, but standing still does not trigger a new shot merely because the round reset. Ground and naval enemy units are eligible. No automatic attack on buildings, no friendly fire, no splash, no raycast beyond visibility. Apply Guardian interception and cover. Surviving units keep moving unless another effect stops them; Ballista damage alone does not interrupt movement. Resolve multiple eligible towers in stable ID order, rechecking target existence and charge after each shot. Dead targets cannot trigger additional wasted shots. No reaction to recruitment, unloading, or stationary units in this version. Show charged/spent state clearly.

### Field Hospital

Manually select one orthogonally adjacent friendly organic unit and heal 2 HP (up to maximum), at most once per hospital per owner turn. Cost: 2 food + 1 medicine per healing. Reset use allowance at beginning of owner turn. Requires operational hospital. Cannot heal mechanical units, passengers, dead units or full-HP targets; no status removal. Hospitals themselves do not heal automatically and cannot attack. Show available patients with highlights, healing preview and resource cost.

### Reinforced Wall

Passive 18 HP blocker, requires the Alloy Forge unlock and its fixed recipe. No attack, no reaction. Keep existing wall and stone wall as distinct cheaper buildings. Render connected wall visuals correctly without changing occupancy rules.

## 9. Unit-deployed terrain improvements, disarming and timed bombs

Deployable improvements are terrain overlays, not ordinary buildings. Barricades, mechanical traps and timed bombs must be physically placed by a unit, never built remotely via the general building menu. At most one of these deployables per tile. Preserve existing bridges as separate terrain improvements, but do not allow any of these three deployables on bridges, water, mountains, landmarks, rare-deposit tiles, ordinary buildings, or another independent unit at placement. Use an orthogonally adjacent, currently visible, unoccupied traversable land tile. Existing grassland, farmland, forest, desert and swamp may host them. Once placed, ground units can enter the tile, so a deployable does not consume the unit/building slot. Do not allow building construction directly over a deployable. Clear/deploy/disarm commands must respect fog and ownership; hidden enemy traps must not be exposed merely by placement previews or failed commands. Do not allow ordinary terrain work to overwrite a deployable.

| Improvement | Placed by | Cost | Activation | Removed by |
|---|---|---|---|---|
| Barricade | Worker, Engineering Guild unlock | 2 wood | Beginning of owner's next turn | Worker (Engineering Guild unlock) |
| Mechanical Trap | Trapper | 1 metal + 1 tool | Beginning of owner's next turn | Trapper, or Worker with Engineering Guild |
| Timed Bomb | Bombardier | 2 munitions | Explodes at end of owner's next turn | Bombardier, or Worker with Engineering Guild |

Placement pays materials immediately and consumes all remaining unit actions. A barricade is a one-turn worker project: worker remains stationary until completion, can cancel; worker death cancels unfinished work. Traps and bombs are immediately placed independent objects with their own owner/timing. Killing or moving the Trapper/Bombardier afterwards does not cancel them. A mechanical trap before activation cannot trigger; a bomb starts its timer immediately and can be disarmed before it explodes. Pending trap/bomb markers are visible to their owner and detectable by opposing Scouts/Watchtowers.

Disarm/dismantle: the authorized unit stands on an orthogonally adjacent tile and selects a currently visible, known improvement. No material cost or refund. Removal is immediate and consumes remaining actions. Allow own or enemy improvement removal by the appropriate specialist. Workers require Engineering Guild for all three removal actions; Bombardiers can disarm timed bombs immediately upon recruitment; Trappers can disarm mechanical traps immediately upon recruitment. Workers cannot place traps or bombs, Bombardiers cannot place mechanical traps, Trappers cannot place bombs. Do not add separate generic explosive mine or remote detonation.

### Barricade

Publicly visible whenever the cell is visible, remembered under fog like other visible terrain improvements. It does not damage units and does not block the tile outright. Entering it costs the normal underlying terrain entry cost, then consumes all remaining movement and ends that movement command, for everyone including the owner. It is reusable and remains until dismantled. Units can still use their active attack/ability afterward if eligible. Ensure pathfinding treats a barricade as a reachable terminal tile, not a pass-through in the same turn.

### Mechanical Trap

Hidden from enemies unless detected. Owner's own ground units can cross safely. The first enemy ground unit entering an armed trap takes 1 damage, immediately stops movement, and becomes immobilized through the end of its owner's next turn (including the remainder of its current turn). It can still use non-movement actions. The trap is consumed, even if the damage kills the target. No splash, no building damage, no terrain cover or Guardian interception. A unit already on the tile when a trap arms does not trigger it until a new movement entry occurs. No ship triggers. Do not extend an existing immobilization if the unit already has one; damage still applies. Trap trigger and death must be resolved at the actual movement step, not at the destination of a multi-tile command.

### Timed Bomb — authoritative final rules

This section overrides all previous Bombardier/explosive mine designs, including any previous larger blast radius or graduated damage values.

- Place on an adjacent legal tile during the Bombardier's owner's turn. Placement consumes its action and remaining movement. Store owner, placement owner-turn index, unique stable ID, and detonation due at the end of that owner's next turn. Example: placed on player A's turn 10; all other players have their intervening turn; A can move its Bombardier and other units away on A's turn 11; at the END of A's turn 11, the bomb detonates automatically. Not at the end of placement turn, not at the start of next turn, not based on a global round or real time. This gives the enemy one intervening turn to detect/disarm or evacuate and the bomber one subsequent turn to escape.
- **Blast radius exactly 1 Manhattan cell: center plus its four orthogonal neighbors (maximum five cells, clipped at map edges). Every affected unit and every affected building takes exactly 6 HP damage per explosion.** No diagonal damage, no falloff, no additional area, no random damage. Friendly fire applies equally to units and buildings, including the Bombardier and the owner's HQ. No terrain defense, Guardian interception, armor, counterattack, or immunity. A unit on water, mountain, bridge, etc. within the footprint is affected. Buildings under construction also take damage. No separate damage to transported passengers unless their transport is destroyed, in which case existing passenger-death rules apply.
- Multiple bombs due at the same end-turn are resolved **one by one in stable placement order (then stable ID)**. Each bomb's damage is applied separately to the state left by previous explosions. Surviving objects take additional damage from each overlapping blast. A building with 16 HP hit by two bombs has 4 HP remaining; three overlapping bombs destroy it. Do not merge footprints, cap per-turn damage at 6, or apply only the first bomb to an overlapping object. Process each due bomb even if the owner loses its HQ during an earlier explosion of the same due batch; finish the due batch before final elimination/victory resolution to avoid skipped damage. Use the existing simultaneous-victory/draw policy, or define deterministic draw handling if all players lose their HQ in that batch.
- Resolve damage simultaneously within a single blast footprint, then remove killed objects and their passengers, recalculate relevant visibility/production assignments and continue to the next bomb. Bombs do not trigger, destroy or prematurely detonate other bombs. Bombs do not damage terrain, deposits, bridges, barricades or mechanical traps. Remove the detonated bomb itself. There is no contact trigger, manual detonation or ability to extend the timer. Killing the Bombardier never prevents an already placed bomb from exploding. Outside an already-processing due batch, remove remaining deployables when their owner is eliminated in accordance with existing elimination cleanup; no orphan owner turns.
- Hidden from enemies until detected by Scout/Watchtower, or otherwise explicitly revealed by an observable event; do not automatically reveal placement to the entire map. The owner always knows its bombs. When visible and detected, display timer and exact five-cell footprint. A detected enemy bomb can be disarmed before it explodes by an authorized adjacent unit. When fogged, display only remembered information with a stale marker, never live enemy countdown updates or actual hidden removal. No live hidden victim information in previews or animations.
- Detonations must be resolved as part of the authoritative end-turn transaction before handing over, resetting camera or evaluating round-based victory countdowns. A surviving due bomb is not saved with an already-past detonation time. Persist pending bombs and their due owner-turn indices through save/load. Bot playback shows each observable explosion separately; hidden explosions are resolved silently unless the observing player sees effects.

Example footprint (each marked cell takes 6 damage):

```text
.  .  .  .  .
.  .  6  .  .
.  6  B  6  .   B = bomb center, also 6 damage
.  .  6  .  .
.  .  .  .  .
```

## 10. Fog of war, Scouts and trap detection

Preserve current three visibility states (unexplored, remembered/stale grey, currently visible), per-player observations, Manhattan-radius source union, no terrain occlusion for ordinary visibility, and fog-safe bot decisions. A trap being on an otherwise visible tile does not itself make the trap visible to the enemy. Detection is separate from ordinary visibility but uses exactly the SAME radius as the detecting source; no extra detection-radius parameter for Scouts or Watchtowers.

- Scouts recruitable at HQ from the beginning with no unlock or building prerequisite; no free starting scout required if the current game starts with a worker. Movement allowance 3, visibility radius 4. Mountain traversal (cost 1) requires Explorers' Guild. Scouts cannot attack. Existing transport rules apply.
- Watchtower: radius 4 over both land and water (retain the discussed distinction from Lighthouse), passive, detects traps across its full visibility radius.
- Lighthouse: radius 7 over water and 2 over land (including terrain distinctions for bridges based on underlying water). Does not gain hidden-trap detection in this update; its role is maritime reconnaissance. Preserve other existing ordinary unit/building visibility radii, including controlled landmark vision.
- Scouts and completed Watchtowers automatically detect ALL enemy concealed mechanical traps and timed bombs in their entire current visibility radius, including unarmed/pending ones. Not just adjacent tiles or a separate radius 2. A loaded Scout has no independent vision/detection. A fully disabled Scout still provides normal passive visibility/detection (these are not active abilities or reactions). Pending/destroyed watchtowers do not detect.
- Recompute detection alongside visibility after all relevant state changes, including every intermediate movement step, construction completion, disarming and destruction. A detected trap stays known to the observing player while currently visible even if the detecting source leaves; update/removal can be observed if that tile is currently visible and the object had been detected, but a newly placed replacement with a different ID requires fresh detection. If the tile becomes fogged, retain only the last-known snapshot; do not erase it based on unseen disarming, detonation or replacement. Never show a newly placed hidden object just because an older trap was known at that coordinate.
- Ordinary observers can see barricades, not undetected traps/bombs. If a trap triggers on their own unit, they may observe the event and damage, not other unrelated hidden traps. Fog-disabled games reveal terrain and units globally, but concealed traps still require a detecting source, except in explicit omniscient debug mode. This preserves the purpose of trap detection even in a full-map-visibility game.
- Every tooltip, action preview, bot decision, animation, movement path and sound/notification must obey the observing player's knowledge. Hidden traps cannot appear in pathfinding costs or movement previews until known. The engine executes movement step by step and resolves actual hidden trap triggers without leaking unrelated hidden data. A Sentinel cannot shoot across a gap in current visibility even when the terrain was explored earlier.

### Territorial victory — Scouts only

Only a Scout whose owner has completed Explorers' Guild may capture landmarks. Fighters and every other unit lose landmark capture ability, regardless of Training Grounds. Scouts have no attack and can capture using movement/occupation alone. The goal is to enable a viable territorial victory with Scouts and transports and no conventional military units.

A Scout must occupy the landmark continuously until the beginning of its next owner turn. On completion of that interval, assign landmark ownership to the Scout's player. The Scout must be alive, independently on-map, and still on the same landmark. Leaving, boarding, death, or being replaced interrupts the pending capture; returning starts a fresh interval. A fully disabled Scout cannot complete capture during its disabled owner turn; if it stays on the cell, complete at the next eligible owner-turn beginning. Immobilization alone does not stop capture. Other units can physically defend/block landmark access, but cannot claim ownership. Captured ownership persists after the Scout leaves. Existing landmark economic bonuses, vision effects, counts, distributed placement, territorial victory thresholds and five-round control countdown remain unchanged. Preserve existing capture history on save migration; do not reset already owned landmarks just because the capture unit type changed. Cancel pending legacy fighter captures with no retroactive resource or ownership loss.

Keep the original landmark distribution targets (3/5/8/12 for 12/16/24/32 maps, victory thresholds 2/4/6/9, or current tested equivalents). Validate actual travel feasibility including mountain-capable Scouts, bridges and transport ships. A bot pursuing this path should prioritize accessible landmarks, Scouts, the Explorers' Guild and transport without needing to unlock Training Grounds or recruit fighters.

## 11. Mobile UI and graphics

Preserve the existing mobile-first, landscape, icon-first design and improve it for the expanded mechanics. Minimum permanent text, maximum clear and stylish icons; original illustrated sprites/icons, coherent palette and silhouettes. No generic emoji as final artwork or external image requests. Keep existing map zoom/pan, touch targets, safe-area layout, camera fit on every new turn, manual fit button, visible bot playback and speed settings.

22 resources cannot all occupy the main HUD. Show the three basic resources prominently, plus Gold where space permits. Group the remaining resources into compact expandable panels: intermediate goods, rare strategic resources, advanced manufactured goods. Show icons and stock quantities; reveal net income and exact uses on long press. Allow inspecting all resources easily without leaving gameplay. Use compact visual cues for available/locked construction, recruitment and abilities; do not make the user scroll a single huge ungrouped building list. Keep fixed costs readable as icon + quantity combinations. Show prerequisite buildings and how to obtain each missing resource, including licensed trade.

Make new terrain unmistakable at normal map scale. Rare deposits must be distinct from terrain and landmarks, with a small icon/marker and a clear tooltip. Display extraction assignment and yield on selected cells/buildings. Do not clutter every tile with numerical statistics. Desert and swamp should be visually identifiable without relying only on color. Distinct unit silhouettes for Guardian, Trapper, Bombardier, Apothecary and Sentinel; facing arrow and deployment state for the Sentinel. Organic/mechanical category icon in unit details.

Every cell, terrain, resource, building, unit, button, status, icon, disabled control, ability, trade item and other interactive UI object must support a long-press tooltip. Include exact costs, required capabilities, effects, damage, status duration, reaction availability, detection radius, and reasons an action is unavailable where relevant. Preserve existing tap/drag/pinch/long-press gesture disambiguation; long press must not execute a normal tap or command. Tooltips must use the active observer's projected knowledge, not full state.

Combat and deployment previews:

- Guardian: indicate covered adjacent tiles, remaining interception charge, intercepted damage and recipient on attack preview.
- Trapper/Apothecary: show valid targets, immunities and the target-owner turn on which status expires; identify blocked move vs blocked all actions.
- Sentinel: display direction selector on deploy/reorient, ray to first eligible visible target or blocker, damage preview. No hidden target markers. Clear facing arrows on deployed units.
- Bombardier: highlight legal placement cells, exact five-cell footprint and 6 damage per affected cell, known friendly units/buildings at risk. Warn before confirming placement in a footprint with known friendly assets. Show a clear timer and blast preview when inspecting own or detected bombs. Distinguish stale remembered bombs from live ones. Multiple own overlapping pending bombs can show combined *potential* damage, explicitly not a prediction of future occupancy. Never imply bombs explode immediately.
- Mechanical trap/barricade: recognizable tile overlays, pending/armed states where known; authorized disarm/dismantle actions in contextual panel. Scout and Watchtower selection highlights their actual detection/visibility area.
- Ballista: charged/spent state and range. Movement preview indicates known reaction and trap risks without guaranteeing the outcome when information is hidden. Field Hospital: healing targets, cost and HP preview.
- Scout landmark capture: progress marker, unlocked/locked state, ownership and territorial countdown. No Fighter capture action.

Keep animations brief but legible. Show each visible bomb explosion in sequence with per-blast damage feedback, each observable reaction shot/interception, status effect and destruction. Skip hidden effects without revealing their location. Avoid forcing the camera to pan to every effect; preserve camera reset only at new turn. Use optional reduced/instant animations. All animation and sound are presentation only, never determine simulation timing.

## 12. Engine architecture, turn order, undo and saves

Extend existing engine and shared command validation; humans and bots use the same commands and cannot directly mutate authoritative state. Prefer composable effect primitives (direct damage, area damage, immobilize, disable, healing, interception, limited reaction, timed terrain improvement, directional ray), but avoid a speculative universal scripting framework. Centralize data-driven resource recipes, unlocks, terrain costs, unit categories, ability ranges, damage, timers and costs. Preserve stable IDs and deterministic ordering.

Suggested commands, adapted to the repository's naming conventions:

```text
Immobilize(trapperId, targetUnitId)
Disable(apothecaryId, targetUnitId)
HealUnit(apothecaryId, targetUnitId)
HealAtHospital(hospitalId, targetUnitId)
DeploySentinel(unitId, direction)
ReorientSentinel(unitId, direction)
FireSentinel(unitId)
UndeploySentinel(unitId)
StartBarricade(workerId, targetTile)
PlaceMechanicalTrap(trapperId, targetTile)
PlaceTimedBomb(bombardierId, targetTile)
RemoveDeployable(unitId, targetTile)
PurchaseTradeLicense(marketId, licenseId)
EndTurn()
```

All ability commands validate player ownership, current active turn, operational prerequisites, actor status, action allowance, costs, target type, placement, range and visibility. Reactions are generated only by the engine in response to eligible events. Never expose a separate command for a human or bot to manually trigger an automatic reaction or prematurely detonate a bomb.

Track explicit per-player owner-turn indices, global round index, due events and status expiration. Retain the current beginning-of-turn sequence but integrate new mechanics consistently: expire statuses only after their specified target-owner end-turn; evaluate whether a unit is disabled for its current beginning-of-turn work/capture; activate due traps, complete legal worker projects/buildings/recruitment and process income as appropriate; update vision/detection; reset per-turn unit/building allowances. Landmark captures are evaluated at beginning of Scout owner's turn before applicable landmark income. Reset new per-round reactions exactly once on global round rollover. Ensure disabled/immobilized units do not regain forbidden actions through ordinary reset logic. Preserve current permanent unlock behavior.

Movement commands execute tile by tile. After each entry, update relevant visibility/detection, resolve an armed enemy mechanical trap if present, then surviving-target Ballista reactions in stable order. Stop movement on death, triggered immobilization, barricade or a newly invalid route; only consume actual movement, except explicit all-remaining-movement effects. No reactions to phantom intermediate tiles or blocked steps. Resolve direct attacks through eligibility, Guardian interception, cover, damage, death cleanup and eligible Fighter counterattack. Apply area damage simultaneously within a single effect, with sequential ordering between separate bombs. End-turn resolves all due bombs before elimination/victory checks and next-player handover; process all due explosions even when they overlap or destroy HQs. Outside the due-bomb batch preserve existing immediate elimination and victory rules. Round-based progress advances once per completed round only.

One-step undo remains for the latest eligible successful human action in the same turn. Restore all authoritative state changes of that command atomically, including resources, statuses, movement, deployment, terrain projects, timer state, damage, reaction charges, transport passengers, snapshots and pending capture. A movement command's automatic trap/tower reactions belong to that same transaction; if it reveals new enemy information (including previously hidden traps, bomb positions, obstacles, units or other observations at intermediate steps), undo must be unavailable under existing fog-safe rules. An action revealing hidden information through an attack or reaction also cannot be undone. Clear undo on later non-undoable actions, turn transition, game-over or bot turn as currently implemented. Never allow undo of an end-turn detonation batch, across turns or repeatedly back through older history. Persist/clear undo according to the existing save policy. No information leak through undo availability beyond what the acting player has legitimately observed.

Use versioned saves. Migrate existing saves to initialize new resource stocks to zero; infer unit categories from unit type; initialize new statuses, reaction flags, deployment and improvement state; preserve original map terrain, current resources, buildings, units, transport contents, permanent abilities, landmark ownership, current player, round and victory progress. For already learned Explorers' Guild, grant the new capture ability; do not revoke its mountain ability. Training Grounds retains counterattack but no longer grants capture. Cancel obsolete pending Fighter captures. Do not regenerate existing maps or scatter new biomes/deposits retroactively into active matches. Old maps with no strategic deposits remain economically completable by trade. Existing already-built Monument keeps its original paid construction and active victory progress; do not charge new costs retroactively. Validate and document migration, preserve backups of legacy saves, handle invalid/imported data gracefully. New games use the full new rules. If a partial old-version implementation differs from prior specification, inspect and adapt migration rather than assuming data fields exist.

Save after successful actions and at safe deterministic turn checkpoints; an end-turn bomb batch must commit atomically (or persist a deterministic exactly-once event cursor). App suspension/reload must not detonate bombs twice, skip a blast, reset a timer, duplicate bot actions or lose a pending order. Maintain offline PWA and existing deployment workflow.

## 13. Bots and strategy diversity

Improve the existing rule-based AI incrementally; no LLM, exhaustive tactical search or heavy dependencies. All AI choices use its own fog/detection projection and the exact same legal commands as human players. Preserve bounded action budgets and deterministic tie-breaks. No resource gifts, hidden deposit knowledge, undiscovered trap knowledge or hidden target shooting.

Allow different weighted strategic preferences selected from the current map and discovered opportunities: exploration/territory, early aggression, defensive industry, engineering, demolition, biological support, commercial economy. These are bot decision profiles, not mandatory player factions or separate rule sets. A bot should adapt if its chosen rare resources are absent/inaccessible. Give priority to a viable initial economy and avoid expanding every branch mindlessly. Use scouts to explore beyond starting area, find rare deposits and establish remote extractors, and learn the Explorers' Guild before deliberately capturing landmarks. Do not recruit fighters solely to capture landmarks. Allow exploration-oriented bots to use Scouts and transports as their main expansion units.

Basic new tactical behaviors:

- Guardian stays adjacent to valuable vulnerable allies, especially siege engines, Bombardiers and Sentinels; account for reaction charge and area-attack vulnerability.
- Trapper immobilizes threats or retreating targets; deploys traps on useful approaches. Avoid redundant immobilization.
- Apothecary disables high-priority organic targets, respects immunity and heals injured allies when useful.
- Bombardier considers nearby enemy buildings and unit clusters, checks planned friendly exposure, places bombs legally, and tries to withdraw before detonation. React to detected enemy bombs by disarming with authorized units or evacuating movable units. Treat overlapping blasts as cumulative; do not pretend a future target will remain stationary.
- Sentinel chooses an unobstructed useful firing direction, deploys, fires at the first visible target when available, and reorients/undeploys if the position ceases to be useful. No firing through remembered fog or friendly units.
- Place Ballista Towers and barricades near defensive approaches rather than indiscriminately blocking own economy. Use Field Hospitals for recovery. Scout/Watchtower detection and disarm options must be considered when known.
- Evaluate known terrain cover, movement penalties, interception and reaction threats. Respect all unit/building damage restrictions, including Warships never damaging buildings.
- Build targeted advanced processing chains; use production toggles to avoid exhausting essential inputs. Pursue strategic deposits before expensive imports, and buy missing goods when pursuing Monument victory. Recognize maps without every rare resource and plan gold/trading capacity rather than waiting forever for unavailable deposits.

Simple per-ability heuristics are sufficient for first implementation. No requirement for multi-turn tactical puzzle solving. Preserve visible bot moves, observer-specific playback and instant headless simulation. Never disclose a bot's hidden bomb placements, resource discoveries or Sentinel targeting through camera movement, tooltip data or notifications.

## 14. Tests and acceptance criteria

Keep the current project runnable after each implementation phase. Extend automated tests using the existing Termux-compatible framework. Run all old/new tests, type checks, and production build. Update existing tests whose expected mechanics intentionally changed; do not remove unrelated coverage. Add focused regression tests for:

- Deterministic terrain/deposit generation; rare counts and spacing; deposit terrain compatibility; every start has a viable basic economy; maps without some strategic resources; feasible extraction locations and distributed landmarks; zero natural farmland; varied map patterns; no unbounded generation loops.
- Grassland/desert construction, swamp movement (including units with allowance below 3), no desert/swamp terraforming, no creation/erasure of deposits, rare resource assignments competing with basic extraction, independent processing recipes and deterministic batch order, paused/starved production, no negative resources or circular prerequisites.
- All 22 resources have a direct cost use; single fixed recipe per item; all new branch unlocks and recruitment; learned capabilities persist after prerequisite demolition; no other strategic branch required for a primary specialist; early military rush and Scout-only exploration path accessible.
- Strategic and Specialized Goods Trade licenses; exact expensive exchange rates, shared allowances, per-turn reset, trading absent deposits, no profitable imported-input loops, commercial buildings; Monument requires all twelve manufactured resource types and Gold, not basic/raw strategic resources, remains reachable through trade, and uses existing victory countdown.
- Guardian interception once per round, adjacent units only, stable selection among multiple Guardians, no chaining, no area/trap/bomb/status interception, actual recipient's terrain cover, no retaliatory hit from an unharmed Fighter, charge reset and disabled protection.
- Trapper range and ground-only immobilization, target-owner expiration, no stacking, can still attack while immobilized; Apothecary organic-only disable, complete action/reaction block, immunity gap, mechanical immunity, healing caps/costs and no mechanical healing; transport/passenger status rules.
- Sentinel deploy, no same-turn shot, four directions, unlimited distance, first enemy only, friendly unit/building/mountain/fog blockers (including a single explored-but-not-currently-visible intermediate cell), no overwatch, no piercing, no building damage, cannot move while deployed, action costs for reorientation/undeploy, 5 damage and Guardian/cover interaction; long-range shots made possible by allied vision.
- Ballista automatic one-shot-per-round behavior, range and visibility, stable order, no stationary or recruitment triggers, no attack on buildings, intercept/cover and surviving movement; Hospital action allowance, organic-only patient, resource cost, healing cap; wall occupancy and siege/bomb destruction.
- Deployment restrictions, correct deploying/disarming unit and unlock, costs, activation, worker project cancellation, barricade ends movement for everyone, trap trigger during intermediate path step, single use and status, no ship trigger, no friendly contact trigger.
- **Bomb regression suite:** placement on owner turn N; no explosion at end N, no explosion during opponent turn or beginning N+1, detonation only at end N+1; intervening disarm; bomber can move away, death of bomber does not cancel; exactly center + four orthogonal cells, 6 damage everywhere, no diagonal damage; map-edge clipping; units AND buildings of both sides, under-construction structures, cover/protection ignored, transport passenger cleanup; overlapping bombs resolved separately in stable order (16 HP building -> 10 -> 4 -> destroyed), no chain reaction or terrain/improvement destruction, all due bombs process before victory even if HQ destroyed; save/reload pending bombs and end-turn batch without duplicate/skipped explosions.
- Scouts and Watchtowers detect every hidden trap/bomb within their own full visibility radius (edge and just outside tests), not radius 2; no detector from passengers or unfinished towers; fogged snapshots remain stale; old detected object removed/replaced in hidden area does not leak; new replacement not automatically revealed; Lighthouse water/land visibility difference; no hidden info in preview, pathfinding, AI, undo, playback or tooltip.
- Only unlocked Scouts capture landmarks, occupation interval, interruption by movement/boarding/death, non-Scout blocking without capture, mountain unlock, preserved ownership/bonuses/countdowns, Scout-only territorial victory without recruiting fighters or constructing barracks.
- Existing fighter vs ship behavior, siege building-only, Warship anti-unit-only and friendly fire, transport capacity, selected spawn, fog, hot seat, one-slot occupancy and no duplicate objects; verify all prior unrelated mechanics remain functional.
- Atomic one-step undo for new abilities, placement, disarming, healing and deployment including reaction/timer rollback; no undo after hidden revelation or end-turn; deterministic save/load/migration including existing Monument/landmark progress, no regeneration of legacy maps.
- Mobile usability: expandable resource HUD, icon-only controls with universal long-press tooltips, no accidental commands on long press, touch/zoom/pan behavior, selection overlays, distinct terrain and unit sprites, bot animations/visibility, fit-to-screen at every turn, offline production build. Test on actual Android browser if accessible; otherwise document what was only simulated or inspected.

Run automated bot-vs-bot games on multiple seeds, sizes, map types and player counts. Log strategy choice, unlock timings, resource production/stock, exploration, deposit exploitation, specialized unit use, landmark capture and victory type/turn, and verify no deadlock/crash/illegal move. Use targeted deterministic fixtures to demonstrate a Scout/transport-only territorial win, early military threat, each independent specialist branch, and a Monument build with imported goods. Do not require every simulated bot game to end by an arbitrary turn count; cap simulation safely and report stalls. Verify time-to-victory and relative costs, especially expensive Monument imports, traps/disable lockouts, Sentinel line-of-fire difficulty and bomb strength. Balance through centralized numerical costs/HP/turns rather than removing unique mechanics or violating final requested bomb/ability rules.

## 15. Implementation order and deliverables

Implement as successive compatible phases, keeping the existing application playable and tested after each:

1. Inspect baseline and identify migration/config changes. Add desert/swamp, rare deposits, map generation and fog-safe resource rendering.
2. Add extractors, manufactured resources, independent infrastructure unlocks, commercial buildings, expensive trade, single new Monument cost. Verify bootstrap and non-circular dependencies.
3. Update Scout landmark capture, Watchtower/Lighthouse distinction, trap detection infrastructure and terrain cover. Add organic/mechanical unit classification and reusable action/status/reaction primitives.
4. Add Guardian, Trapper, Apothecary, Sentinel and their exact abilities; add defensive buildings and unit-deployed barricades/mechanical traps.
5. Add Bombardier with delayed bombs (no direct attack), sequential detonation, disarming, destruction and turn/victory integration. Test all timing cases before enabling bot bomb placement.
6. Extend bot strategies and tactics, mobile icon UI/overlays, tooltips, visible playback, undo, persistence and regression coverage. Run full tests/build, playtest and adjust configurable provisional values where justified.

Deliver complete source changes integrated into the existing repository, not a separate demo or just a plan. Update README/game rules and configuration documentation. Document added recipes, costs, abilities, immunities, deployment/disarm rules, bomb timing, fog/detection, Scout-only territorial path and save migration. Report actual tests/build commands and results, known limitations, any defaults chosen or deviations made, and balancing observations. Do not claim tests or actual Android playtesting that were not performed. Keep the game installable and runnable using the existing Termux workflow.

Success means a player can discover valuable rare deposits, develop a distinct civilization based on those opportunities, trade expensively for missing resources, pursue territorial victory with Scouts and transport, use specialized armies with genuinely different abilities, place and disarm delayed bombs, fire a deployed Sentinel down a clear visible corridor, and pursue the single comprehensive Great Monument without losing the enjoyable gradual progression of the existing game.
