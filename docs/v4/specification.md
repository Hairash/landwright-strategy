# Landwright v4 — Economy, Learnable Technologies and Defensive Warfare

**Implementation specification for Codex**
**Scope:** Incremental update of the existing playable Landwright game.
**Baseline:** Current repository, `codex-strategy-game-v2.md`, `codex-strategy-game-v3.md`, and the subsequent agreed design discussion. This document supersedes conflicting older requirements. It is not a request to rewrite the game.

## 1. Objective and instructions to Codex

Implement the new economic and technological design in the existing game, preserving the enjoyable gradual development, strategic variety, working engine, UI, assets and deployment workflow.

The main goals are:

1. Replace the 22-resource system with 13 interconnected resources. Remove strategic deposit overlays and six isolated advanced production chains. Oil and Herbs become ordinary natural resources; Explosives becomes a useful manufactured resource.
2. Make geography meaningful through the seven existing terrain types, without requiring rare deposits to unlock ordinary advanced technologies.
3. Keep early aggression inexpensive and viable, while ensuring affordable defensive responses are available early and advanced defenses can be reached before advanced offensive weapons.
4. Replace instant guild unlocks with individually selected, resource-paid, one-turn technologies. Players choose which skills to learn instead of automatically gaining all capabilities upon building a guild.
5. Make barricades permanent, damaging, visible defenses and mechanical traps stronger concealed hazards. Physical hazards affect every faction equally.
6. Strengthen ordinary commerce and broaden the uses of Oil, Herbs, Textile, Bricks, Tools and Equipment.

### Workflow and constraints

- Inspect the repository first: configuration, engine, map generation, production, construction, capabilities, unit abilities, trading, bots, UI, asset registry, save schema, tests, and existing README. Run the existing tests/build before changes if feasible.
- Preserve the existing TypeScript/Vite/Canvas/HTML/CSS/PWA stack (or actual equivalent), Android-first offline play, hot seat, human/bot configurations, local saves, JSON import/export, seeded maps, one-step undo, camera controls, bot playback, long-press tooltips and existing deployment workflow. Development must remain runnable in Android Termux; no heavy dependencies, backend, native Android SDK or network-dependent assets.
- Do not replace the game or redesign unrelated systems. Use current bitmap art and ownership tinting; reuse/rename appropriate existing assets. No wholesale art regeneration.
- Put all numeric balance values and prerequisites into centralized data/config. The values in this document form a coherent initial implementation target. The specifically agreed Builders' Guild, its three skill costs, wall HP/damage, trap ownership and permanence rules are deliberate design decisions; do not casually change them. Other new recipes and rates are proposed defaults, not measured balance results. If the current code differs or playtesting requires adjustment, document the discrepancy and reason; do not silently omit features.
- Implement the full update, not just a design document or UI mockup. Maintain an explicit implementation checklist, add tests, run the build, and report actual results and unresolved issues. If a repository limitation prevents an item, report it precisely rather than pretending it is complete.

### Explicit non-goals

No fourteenth resource (including Mechanisms, Treated Fabric, Composite Materials or Engineering Assemblies); no Trade Federation; no technological victory, Great Machine or engineering district. No new terrain types, new combat units, alternate victory projects, science currency, formal civilization eras, mandatory linear technology tree, physical supply lines, resource delivery, unit upkeep, random combat, magic, or new trap types. Retain the three existing military, territorial and economic victories.

## 2. Change summary (v3 → v4)

| Area | Previous design | New design |
|---|---|---|
| Resources | 22, including 6 strategic raw + 6 dedicated advanced goods | 13; original 10 + Oil, Herbs, Explosives |
| Deposits | Rare overlays scattered over terrain | No deposits; extract Oil from Desert and Herbs from Swamp |
| Industry | Six independent special production chains | Existing core recipes + Explosives; optional Oil-powered extra production |
| Herbs | Mainly Medicine branch | Direct healing, medical infrastructure, land development and exploration skills |
| Defense | Basic Wall gated by Barracks; harmless reusable barricade; strategic materials for late defenses | Separate cheap Builders' Guild; 4-HP wall; damaging permanent barricades; advanced defenses use ordinary industrial goods |
| Fighter | Units only; relatively high food cost | Cheap anti-unit unit; sole building exception: Basic Wall; cheap counterattack skill |
| Trapper | Remote immobilization and concealed traps | Trap placement and disarming only; traps deal 2 HP and immobilize |
| Hazards | Traps affect enemies only; bombs friendly-fire | Barricades, mechanical traps and bombs affect all factions |
| Guilds | Completion grants all associated capabilities immediately | Choose and pay for one skill at a time; completes next owner turn; knowledge permanent |
| Commerce | Rare luxury and pearl branches; expensive category licenses | Independent commercial development; individual licenses; improved exchange; harbor |
| Great Monument | Requires all six rare manufactured goods | Requires ordinary advanced goods and Gold; Oil/Herbs not mandatory |
| Naval warfare | Free Warship splash attacks | Explosives consumed per attack; transport unchanged |
| Terrain engineering | Mountains permanent; swamp mostly obstacle | Learned mountain demolition and swamp drainage; Herb-assisted land work |

## 3. Resource model and terrain

### 3.1 Exactly 13 resources

| Group | Resources |
|---|---|
| Natural (5) | Wood, Food, Ore, Oil, Herbs |
| Primary processed / extracted industrial (4) | Planks, Bricks, Metal, Textile |
| Combined manufactured (3) | Tools, Equipment, Explosives |
| Commercial (1) | Gold |

Remove Crystals, Spices, Tungsten, Pearls, Precision Instruments, Luxury Goods, Reinforced Alloy, Medicine and Jewelry. Replace Munitions with Explosives (reuse the existing icon if appropriate). Oil and Herbs remain but lose the strategic-resource category. All UI lists, stock arrays, income forecasts, cost vectors, trade tables, bot scoring, tooltips, save validation and tests must support exactly these 13 resources in new games. No hidden old strategic resources or obsolete license categories. Do not retain duplicate Munitions and Explosives IDs in live state.

### 3.2 Seven terrain types (no additions)

| Terrain | Ground movement cost | Ordinary building site? | Resource source |
|---|---:|---|---|
| Grassland | 1 | Yes | Flexible construction / terraforming |
| Forest | 2 | No | Wood |
| Farmland | 1 | No | Food or Textile |
| Mountain | Impassable except learned Scout skill (1) | No | Ore |
| Water | Naval 1; ground only on bridge (1) | No | Food via Fishery |
| Desert | 1 | Yes | Oil |
| Swamp | 3 (2 for Workers and Scouts with Fieldcraft) | No | Herbs |

Retain current terrain defense rules and special full-movement entry into high-cost tiles from v3. No special deposit markers. Keep forests' existing direct-attack cover bonus; hazards bypass cover. Desert and swamp should have recognizable art and economically meaningful clusters. Ordinary construction on a desert tile forfeits its Oil extraction potential while occupied by a building. Swamp drainage permanently removes its Herb potential.

Keep extraction spatial: a completed extractor on eligible land can claim adjacent matching terrain tiles, one assigned extractor per source tile across all players/types. Retain deterministic construction-order priority, reassignment when sources/eligibility change, and fog-safe yield previews. Farmland cannot supply both Farm and Weaver simultaneously. Water under bridges retains Fishery eligibility. Oil Well and Herb Garden require at least one currently visible adjacent eligible source at construction, not a deposit overlay. Natural sources are renewable.

Map generation: remove deposit-generation pass entirely. Keep existing map patterns, sizes, seed determinism, sparse natural farmland (0–2% target unless tuned in repository), viable basic-resource starts and distributed landmarks. Generate enough reachable desert and swamp opportunities across varied maps; neither terrain must occur on every map or next to every player. Oil and Herbs must always be importable via ordinary licenses, even if the corresponding terrain is absent. Test island maps, scarce farmland, absent desert/swamp, high player counts and small maps. Do not force symmetry or add new terrains.

## 4. Production and Oil acceleration

### 4.1 Complete production reference

Unchanged baseline recipes below reflect v2/v3; retain already tested unrelated balance changes found in the repository unless conflicting with this update. New or replaced recipes are explicit.

| Building | Output per owner turn / batch | Construction cost | HP |
|---|---|---|---:|
| Headquarters | 2 Wood + 1 Food per turn | Starting only | 16 |
| Lumber Mill | 2 Wood per assigned Forest | 6 Wood | 4 |
| Farm | 1 Food per assigned Farmland | 6 Wood | 4 |
| Mine | 2 Ore per assigned Mountain | 8 Wood | 4 |
| Fishery | 1 Food per assigned Water | 6 Wood | 4 |
| Weaver | 1 Textile per assigned Farmland | 8 Wood + 2 Ore | 4 |
| Oil Well | 1 Oil per assigned Desert | 8 Wood + 2 Ore | 4 |
| Herb Garden | 1 Herb per assigned Swamp | 6 Wood + 2 Food | 4 |
| Sawmill | 3 Wood → 2 Planks | 8 Wood + 2 Ore | 5 |
| Watermill | 2 Wood → 2 Planks | 10 Wood + 3 Ore | 5 |
| Masonry | 3 Ore → 2 Bricks | 8 Wood | 5 |
| Smelter | 2 Ore → 1 Metal | 10 Wood | 5 |
| Toolmaker | 1 Metal + 2 Wood → 1 Tool | 8 Wood + 4 Planks | 5 |
| Armory | 1 Metal + 1 Textile → 1 Equipment | 8 Wood + 4 Bricks | 5 |
| Explosives Factory | 1 Oil + 1 Ore → 1 Explosive | 8 Wood + 4 Bricks + 2 Tools | 5 |

The Explosives recipe is an abstract fictional game recipe, not a real manufacturing process. Reuse/rename the Oil Refinery building for the factory. It requires the Demolition Engineering skill to construct; production becomes available automatically when construction completes. Oil Well and Herb Garden require no guild. Preserve Watermill/Fishery coastal adjacency rules; Watermill does not claim a water tile.

### 4.2 Three processing modes

For each completed owned Sawmill, Watermill, Masonry, Smelter, Toolmaker, Armory and Explosives Factory, replace the production on/off toggle with:

- **Paused:** no inputs consumed, no output.
- **Normal:** one ordinary batch per owner turn.
- **Accelerated:** one ordinary batch plus an optional second batch costing 1 additional Oil, with all ordinary inputs required for both batches.

For example, a normal Smelter converts 2 Ore into 1 Metal; accelerated output is 4 Ore + 1 Oil → 2 Metal. For the Explosives Factory the extra batch also consumes its normal Oil input (two ordinary batches plus one extra Oil = 3 Oil + 2 Ore → 2 Explosives). This is intentional.

Implementation default: attempt the normal batch first; if it succeeds and sufficient inputs including extra Oil remain, execute the extra batch atomically. Otherwise keep the normal output and show acceleration starved. Never consume Oil for a failed extra batch; never consume partial ordinary inputs or go negative. Accelerated mode remains selected until changed, rather than silently reverting. Do not accelerate extractors, HQ, markets, landmarks, skill learning, recruitment or passive Gold income. No free Oil production loop. No separate technology or building is required for acceleration in this version.

Process extractors and income first, then Planks/Bricks/Metal, then Tools/Equipment/Explosives in stable existing building order within each stage. Newly produced inputs are available to later stages in the same owner turn. Keep the forecast and actual production on the same non-mutating simulation/engine routine; report normal vs accelerated output, missing inputs, net income, and uncertainty due to fog/pending projects. The selected mode persists in saves and can be changed by both players and bots through the same validated command. Mode changes obey one-step undo rules.

### 4.3 Uses of resources beyond their recipes

- Oil: acceleration, Explosives production and trade. No mandatory Oil cost for ordinary transport or Shipyard construction; this preserves an independent exploration/naval mobility route. Warship attacks use Explosives instead.
- Herbs: skill development in agriculture, exploration and medicine; direct Apothecary and Field Hospital costs/healing; faster land development. No separate Medicine or treated-fabric resource.
- Bricks: important for guilds, permanent fortifications and advanced facilities.
- Textile: remains important for ships, exploration, medicine, commerce and Equipment; also used in skills and advanced commercial buildings.
- Equipment: important for advanced units, mountaineering, advanced fortifications, naval development and precision engineering.
- Tools and Planks: central to engineering, bridges, advanced buildings and Sentinel construction.

Do not change the existing primary resource production ratios solely to implement this redesign. No automatic market conversion.

## 5. Technology learning — engine and UX rules

### 5.1 Separate buildings, skills and local functions

Construction of a guild gives access to its technology catalogue, not the skills themselves. A completed eligible building may start a technology if the player meets its prerequisites and pays its resource cost. The player explicitly clicks/chooses Learn. Deduct resources immediately. Complete at the beginning of that player's next turn (one owner-turn interval). Skills apply permanently, player-wide, to all existing and future relevant units/buildings.

A guild must remain operational until learning completes. If destroyed/demolished before completion, cancel that research without refund (same principle as destroyed paid construction). Already learned skills survive loss of the building. A destroyed local production or recruitment building cannot produce/recruit until rebuilt; permanent knowledge is not a substitute for a local facility. Only one active research per guild instance; different facilities can research simultaneously. Prevent duplicate in-progress or already learned research across a player's facilities. Preserve existing duplicate-building policy; pure research guilds may be limited to one completed/pending instance per player to prevent parallel spam, but must be rebuildable after destruction. Multi-use facilities (Shipyard, Explosives Factory, Precision Workshop, Herbalists' Guild) may have multiple instances. Research allowance is independent of ordinary production/recruitment allowances.

No passive skill learning, skill queue, recurring costs, science points or mandatory linear tree. Most skills within one guild are independent. If the user learns only dismantling, they should not have to learn barricade construction first. Unrelated buildings and basic extraction/production/recruitment must remain accessible. Basic trading still uses existing manual permanent licenses, not research at the Market.

Represent skills in config with stable IDs, name, owning building type, resource cost, duration, effect/capability flags, prerequisite skills/buildings if any. Store learned IDs per player and pending research records (stable ID, player, facility, start/due owner-turn index). Validate actor ownership, operational state, resources, duplicate prevention, visibility where applicable, prerequisites and phase in shared engine commands. Do not use UI-only locks. Complete research once before dependent beginning-of-turn actions and forecasts; ensure deterministic ordering and saves. No arbitrary progress bar for a one-turn task; display exact remaining owner turns.

### 5.2 Early guilds — finalized Builders' Guild values

| Facility | Cost | HP | Construction prerequisites |
|---|---|---:|---|
| Builders' Guild (NEW) | 6 Wood + 2 Ore | 5 | None |
| Training Grounds | 6 Wood + 2 Food | 6 | None |
| Agricultural Center | 8 Wood + 2 Ore | 5 | None |

| Facility | Skill | Learning cost | Effect / prerequisite |
|---|---|---|---|
| Builders' Guild | Basic Fortification | **8 Wood** | Unlock Basic Wall construction |
| Builders' Guild | Barricade Construction | **6 Wood + 2 Ore** | Workers can place barricades |
| Builders' Guild | Barricade Dismantling | **5 Wood + 1 Ore** | Workers can remove friendly and enemy barricades |
| Training Grounds | Defensive Combat | 4 Food + 4 Wood | Fighters gain existing counterattack |
| Agricultural Center | Cultivation | 4 Food + 4 Wood | Workers can create farmland |
| Agricultural Center | Land Reclamation | 2 Tools + 2 Planks | Workers can drain swamps |
| Agricultural Center | Intensive Cultivation | 3 Herbs + 2 Tools | Optional Herb-assisted farmland creation; also requires Cultivation |

Builders' Guild and each of its three skills take one owner turn. Learning all three sequentially at the same guild costs 25 Wood + 5 Ore total including building, before constructing any walls or barricades. Barricade Dismantling is not innate, does not require Barricade Construction and is deliberately slightly cheaper. No military building prerequisite for any basic defensive infrastructure. Training Grounds and Defensive Combat need only basic resources, with no Metal requirement and no Barracks prerequisite to research.

### 5.3 Engineering, exploration and medical guilds

| Facility | Construction cost | HP | Prerequisite |
|---|---|---:|---|
| Engineering Guild | 6 Planks + 6 Bricks + 3 Tools | 6 | None beyond costs |
| Explorers' Guild | 8 Wood + 4 Textile + 2 Tools | 5 | None beyond costs |
| Herbalists' Guild (renamed Apothecary's Guild) | 8 Wood + 3 Textile + 3 Herbs | 5 | None beyond costs |

| Facility | Skill | Learning cost | Effect / prerequisite |
|---|---|---|---|
| Engineering Guild | Reforestation | 2 Tools + 2 Food | Forest planting |
| Engineering Guild | Bridge Engineering | 3 Planks + 2 Tools | Bridge construction |
| Engineering Guild | Masonry Fortification | 4 Bricks | Stone Wall construction |
| Engineering Guild | Fortress Engineering | 4 Bricks + 2 Equipment | Fort construction |
| Engineering Guild | Mechanical Traps | 2 Metal + 2 Tools | Trapper recruitment, Worker mechanical trap disarming |
| Engineering Guild | Demolition Engineering | 3 Tools + 4 Bricks | Explosives Factory construction; Worker bomb disarming |
| Explorers' Guild | Cartography | 4 Textile + 1 Tool | Scout landmark capture |
| Explorers' Guild | Mountaineering | 2 Equipment + 2 Textile | Scout mountain traversal (cost 1) |
| Explorers' Guild | Fieldcraft | 2 Herbs + 2 Textile | Workers and Scouts traverse swamp for 2 movement points |
| Herbalists' Guild | Medical Infrastructure | 2 Herbs + 2 Bricks | Field Hospital construction and its local healing |
| Herbalists' Guild | Herbal Medicine | 3 Herbs + 2 Textile | Apothecary recruitment and healing/disable abilities |
| Herbalists' Guild | Advanced Botany | 3 Herbs + 2 Tools | Optional Herb-assisted forest planting; also requires Reforestation |

Herbalists' Guild no longer manufactures a resource. It researches and recruits Apothecaries once Herbal Medicine is learned. Fieldcraft is learned at the Explorers' Guild; Intensive Cultivation at the Agricultural Center. Do not duplicate these skills across buildings or require an extra Herbalists' Guild for them. This is a deliberate simplification of the earlier brainstorm, preserving independent agricultural and exploration paths. No military building required for any of the guilds above.

### 5.4 Advanced defense, precision and demolition

| Facility | Construction cost | HP | Prerequisite |
|---|---|---:|---|
| Fortification Guild | 8 Wood + 4 Bricks + 2 Equipment | 6 | Completed Engineering Guild (no military prerequisite) |
| Precision Workshop | 8 Wood + 4 Bricks + 3 Tools | 6 | Completed Engineering Guild (no specific defensive skill required) |
| Explosives Factory | See production table | 5 | Demolition Engineering |

| Facility | Skill | Learning cost | Effect / prerequisite |
|---|---|---|---|
| Fortification Guild | Reinforced Construction | 3 Bricks + 2 Metal | Reinforced Wall construction |
| Fortification Guild | Defensive Artillery | 2 Tools + 2 Equipment | Ballista Tower construction |
| Fortification Guild | Protective Equipment | 3 Equipment | Guardian recruitment |
| Precision Workshop | Precision Engineering | 3 Equipment + 3 Tools + 2 Planks | Sentinel recruitment at Precision Workshop |
| Explosives Factory | Controlled Demolition | 2 Explosives + 1 Tool | Worker mountain demolition |
| Explosives Factory | Explosive Warfare | 2 Explosives + 2 Equipment | Bombardier recruitment at Workshop |

Precision Workshop does not manufacture Precision Instruments or Mechanisms. Keep its existing sprite and name; it is a technology and recruitment facility. A player must have an operational facility to start learning; after learning, permanent capability survives loss of its source. For the two construction prerequisites requiring an Engineering Guild, check an operational completed owned Engineering Guild when placing the new facility (no learned defensive skill required). This is a proposed explicit interpretation of the prior ambiguous "Engineering Guild capability" requirement.

Balance target: the Fortification Guild and its first defensive research should be reachable before Precision Engineering/Sentinel or Explosive Warfare/Bombardier on comparable viable starts. Do not force an offensive player to learn defense skills just to artificially enforce this timing. Adjust the provisional later recipes using measured build-order results if necessary, not the agreed cheap early counters. Early Stone Walls/Forts and Ballista Towers must remain available without Oil, Herbs, Explosives or military recruitment buildings.

### 5.5 Commercial and naval skills

| Facility | Construction cost | HP | Prerequisite |
|---|---|---:|---|
| Merchants' Guild | 6 Planks + 4 Bricks + 6 Gold | 5 | None beyond costs |
| Shipyard | 8 Planks + 3 Metal + 3 Textile | 6 | Coastal; no skill prerequisite |

| Facility | Skill | Learning cost | Effect / prerequisite |
|---|---|---|---|
| Merchants' Guild | Advanced Commerce | 5 Gold | Tools, Equipment and Explosives license access |
| Merchants' Guild | Commercial Organization | 5 Gold + 2 Textile | Commercial Exchange construction |
| Merchants' Guild | Maritime Commerce | 5 Gold + 2 Planks | Commercial Harbor construction |
| Shipyard | Coastal Navigation | 2 Planks + 2 Textile | Lighthouse construction |

Transport Ships are recruitable immediately at a completed Shipyard. Warship recruitment remains available there as before, but attacks consume Explosives. Do not add a redundant extra naval artillery research requirement in this version; the actual ability to sustain bombardment depends on obtaining ammunition. Basic Oil and Herbs licenses must be accessible without Merchants' Guild. This ensures an absent terrain does not lock the player out of early cross-branch skills.

All technologies above take one owner turn. Except for the finalized Builders' Guild prices, the listed skills are initial balance values, including modest adjustments to keep skill costs meaningful. Avoid redundant prerequisites: no Barracks requirement for Training Grounds, no military branch for defense, no unrelated rare-resource requirement for ordinary industrial or territorial progression. See Section 12 for tests.

## 6. Buildings and recruitment — full roster and revised recipes

### 6.1 Buildings

Retain 39 building types (45 original − 7 removed + 1 new), including the starting HQ. The production facilities in Section 4 (15 types) and research facilities in Section 5 (11 types, one of which is the Explosives Factory already counted in Section 4) are part of this roster. The remaining 14 types are listed below. No new building beyond the Builders' Guild is necessary.

| Building | Construction cost | HP | Requirement / function |
|---|---|---:|---|
| Barracks | 8 Wood | 6 | None; Fighter recruitment; Guardian after skill |
| Workshop | 12 Wood + 5 Ore | 6 | None; Siege Engine, Ground Transport; Trapper/Bombardier after their skills |
| Market | 10 Wood + 2 Ore | 5 | None; ordinary trade, licenses |
| Basic Wall | 3 Wood + 1 Ore | **4** | Basic Fortification; passive blocker |
| Stone Wall | 2 Bricks + 1 Ore | 12 | Masonry Fortification; passive blocker |
| Fort | 6 Bricks + 2 Metal + 2 Equipment | 16 | Fortress Engineering; recruits Fighters/Guardians but no attack |
| Reinforced Wall | 3 Bricks + 3 Metal | 18 | Reinforced Construction; passive blocker |
| Ballista Tower | 6 Wood + 3 Metal + 2 Tools | 8 | Defensive Artillery; automatic defensive shots |
| Watchtower | 6 Wood + 2 Ore | 5 | None; vision/detection |
| Lighthouse | 4 Planks + 3 Bricks | 5 | Coastal Navigation; coastal vision |
| Field Hospital | 6 Wood + 3 Textile + 3 Herbs | 6 | Medical Infrastructure; organic healing |
| Commercial Exchange | 8 Planks + 4 Textile + 4 Tools + 10 Gold | 6 | Commercial Organization; better trade, 1 Gold/turn |
| Commercial Harbor | 8 Planks + 3 Metal + 3 Equipment + 6 Gold | 6 | Maritime Commerce; coastal, 2 Gold/turn |
| Great Monument | See Section 9 | 16 | Economic victory |

**Roster audit:** the research section includes Shipyard, which was originally a recruitment building. The exact unique 39-type roster is below; count unique IDs, not rows in overlapping functional catalogues.

| Group | Exact types |
|---|---|
| Extraction and starting HQ (8) | Headquarters, Lumber Mill, Farm, Mine, Fishery, Weaver, Oil Well, Herb Garden |
| Processing (7) | Sawmill, Watermill, Masonry, Smelter, Toolmaker, Armory, Explosives Factory |
| Guilds/research excluding factory and Shipyard (9) | Builders' Guild, Agricultural Center, Training Grounds, Engineering Guild, Explorers' Guild, Herbalists' Guild, Fortification Guild, Merchants' Guild, Precision Workshop |
| Ordinary recruitment (3) | Barracks, Workshop, Shipyard |
| Fortifications, observation, medicine (8) | Basic Wall, Stone Wall, Reinforced Wall, Fort, Ballista Tower, Watchtower, Lighthouse, Field Hospital |
| Commerce (3) | Market, Commercial Exchange, Commercial Harbor |
| Victory (1) | Great Monument |

Remove Crystal Mine, Tungsten Mine, Spice Garden, Pearl Collector, Jeweler, Luxury Workshop and Alloy Forge from construction menus, live registries and generation. Repurpose Oil Refinery as Explosives Factory, rename Apothecary's Guild as Herbalists' Guild, retain Precision Workshop without production. Reuse existing asset IDs with explicit alias/mapping where useful; don't delete files blindly before verifying shared UI references and legacy saves. Add one consistent Builders' Guild sprite using the existing art style (a repurposed asset is acceptable if visually distinguishable). New tech icons can reuse building/action icons. No additional Archer Tower or new offensive function for Fort is included in this update.

### 6.2 Full unit roster

Keep twelve units. The following is the target cost table; unchanged stats and abilities follow existing v3 rules unless explicitly overridden. The Fighter cost reduction is an initial balance target to preserve early aggression. All advanced material costs formerly involving removed resources must be replaced.

| Unit | Category | HP | Move | Recruitment cost | Recruitment location / technology |
|---|---|---:|---:|---|---|
| Worker | Organic | 2 | 2 | 4 Food | HQ; no skill |
| Scout | Organic | 2 | 3 | 6 Food + 2 Wood | HQ; no skill |
| Fighter | Organic | 4 | 2 | 6 Food + 2 Wood | Barracks or Fort; no skill |
| Siege Engine | Mechanical | 3 | 1 | 14 Wood + 6 Ore + 4 Food | Workshop; no skill |
| Ground Transport | Mechanical | 3 | 5 | 6 Wood + 2 Metal + 2 Planks + 4 Food | Workshop; no skill |
| Transport Ship | Mechanical | 4 | 5 | 8 Planks + 3 Textile + 2 Food | Shipyard; no skill |
| Warship | Mechanical | 5 | 3 | 10 Planks + 4 Textile + 3 Equipment + 4 Food | Shipyard; no skill; each attack uses Explosives |
| Trapper | Organic | 3 | 2 | 7 Food + 2 Textile + 2 Tools | Workshop; Mechanical Traps |
| Guardian | Organic | 6 | 2 | 10 Food + 2 Metal + 3 Equipment | Barracks or Fort; Protective Equipment |
| Bombardier | Organic | 3 | 2 | 8 Food + 2 Metal + 2 Explosives | Workshop; Explosive Warfare |
| Apothecary | Organic | 3 | 2 | 8 Food + 2 Textile + 3 Herbs | Herbalists' Guild; Herbal Medicine |
| Sentinel | Mechanical | 5 | 1 | 6 Wood + 3 Metal + 3 Tools + 2 Equipment + 2 Planks | Precision Workshop; Precision Engineering |

Keep the original explicit adjacent spawn workflow, pending recruitment, cost payment and per-facility limits. Transport capacity remains 3 ground units for Ground Transport and 4 for Transport Ship; passengers do not occupy separate tiles or provide actions/vision. No new unit types, individually purchased upgrades, or ordinary unit upkeep. Technologies affect all relevant units immediately upon completion. Do not let building completion alone bypass advanced recruitment skill checks.

### 6.3 Combat and advanced support changes

- **Fighter:** 2 ordinary direct damage at range 1 to units. Sole building exception: may target Basic Wall for exactly 2 damage. No attacks on stronger walls, Forts, HQ or any other building. Counterattack learned at Training Grounds; preserve existing eligibility, damage and terrain cover. Attacking a Basic Wall never causes a counterattack from the wall. A single Fighter needs two owner-turn attacks against a fresh 4-HP wall. Two Fighters may destroy it sooner if positioned appropriately.
- **Siege Engine:** 4 building-only damage at range 2; one-shots Basic Wall; cannot attack units. Retain its slow movement, vulnerability to Fighters and cheap basic-resource pathway.
- **Trapper:** remove remote Immobilize action entirely (human commands, bot logic, UI, previews, tests). It only places/disarms mechanical traps, with no ordinary direct attack. Trap disarming of known own/enemy traps is intrinsic to the Trapper after recruitment. Workers may learn disarming but cannot place concealed mechanical traps.
- **Guardian:** retain once-per-round interception of eligible direct attacks on orthogonally adjacent allies; no attack, no interception of area damage, hazards or status effects. Preserve deterministic priority, cover, no chaining and existing status interactions.
- **Bombardier:** places timed bombs for 2 Explosives each, can disarm known bombs, no direct attack. Keep v3 timer/blast rules (Section 8). Do not grant ordinary mountain demolition to Bombardiers.
- **Warship:** preserve unit-only area bombardment: 2 HP at target, 1 HP on each orthogonal neighbor, friendly fire, range 3, once per owner turn, currently visible enemy unit as target, no building damage. Each legal executed attack additionally consumes **1 Explosive** from owner's stock. No Explosives → cannot fire; show cost and missing resources. Pay only on successful action, refund on eligible undo. Preserve original cover/area effect rules and friendly-fire preview. Does not require ammo to move or recruit. Any future splash-damage weapons should use Explosives, but no new unit now.
- **Apothecary:** keep existing full disable of organic enemies at range 2, lasting through their next owner turn; no consecutive disable on the same target, mechanical immunity, no direct attack. Healing restores 2 HP to adjacent friendly organic unit, cost **1 Herb** (instead of Medicine), capped at maximum HP; no resurrection or status removal. Keep disable as a free active ability as before, not an extra Herb consumption.
- **Sentinel:** preserve mechanical identity, deployment, selected orthogonal direction, no firing on deployment/reorientation turn, manual fire only, 5 direct damage to first eligible visible enemy along unobstructed line, no building damage. Retain fog line blocking, allied units/buildings/mountains blocking, Guardian interception and cover. No Explosives consumption (not splash).
- **Field Hospital:** manually heal 2 HP to one adjacent friendly organic unit per owner turn, costs 2 Food + 1 Herb, no auto-heal or mechanical repair.
- **Ballista Tower:** retain 2 damage, Manhattan range 2, one reaction per global round, triggered by enemy movement entry/step within range when visible. Can hit ground/naval units; no friendly fire, no building attack, no splash. Standing still is not a new trigger. Preserve Guardian and cover logic. No ammunition requirement for this early defensive counter to advanced offensive weapons.

## 7. Terrain work and Herb-based skills

All work uses existing Worker project timing, terrain eligibility, adjacency, ownership/visibility checks and cancellation rules. Ordinary on-cell terrain actions use the Worker's own tile; bridges and mountain demolition target an orthogonally adjacent eligible tile. Work consumes remaining actions, locks the Worker in place until completion, and cancels without material refund on death or cancellation. Fully disabled Workers pause project progression consistently with existing rules.

| Action | Required skill | Cost | Duration (owner-turn intervals) |
|---|---|---|---:|
| Clear Forest → Grassland | None | Free | 1 |
| Farmland → Grassland | None | Free | 1 |
| Grassland → Farmland | Cultivation | 2 Wood | 3 |
| Grassland → Farmland (intensive) | Cultivation + Intensive Cultivation | 2 Wood + 1 Herb | 1 |
| Grassland → Forest | Reforestation | Free | 2 |
| Grassland → Forest (accelerated) | Reforestation + Advanced Botany | 1 Herb | 1 |
| Build bridge on adjacent Water | Bridge Engineering | 3 Planks + 1 Tool | 2 |
| Drain Swamp → Grassland | Land Reclamation | 2 Tools | 4 |
| Clear adjacent Mountain → Grassland | Controlled Demolition | 3 Explosives + 1 Tool | 3 |

The faster land-development variants are deliberate optional actions, not a second alternative unit/building recipe. Show both normal and accelerated versions; don't automatically spend Herbs. Existing normal actions remain useful when Herbs are unavailable. Fieldcraft permanently changes Worker/Scout swamp movement cost to 2; does not make them immune to hazards. Retain bridge semantics (underlying water, no destruction/collapse, naval passage, no independent building slot). No desert conversion, no new boardwalk mechanic, no arbitrary mountain creation.

Mountain demolition is a game terraforming action, not an ordinary attack or timed bomb. Worker remains on adjacent traversable tile. Target must be visible, unoccupied, not a landmark, not a building, not a pending project. Reserve target until project completes. If it becomes occupied or otherwise invalid at completion, retain/pause pending project or use existing consistent invalid-target behavior; never destroy or relocate units to complete it. No blast damage or free Ore payout. Convert Mountain to Grassland, removing its extraction potential and natural barrier; recompute extraction assignments, pathfinding and visibility. Do not allow this action to overwrite a deployable or other protected feature. Swamp drainage similarly eliminates Herb extraction on that tile permanently. No new source creation beyond existing grassland/farmland/forest rules.

## 8. Defensive improvements — authoritative final rules

### 8.1 Shared placement and removal

Barricades, mechanical traps and bombs are unit-deployed terrain improvements, not buildings, not remotely constructed and not independent occupants. At most one of the three on a tile. Place on currently visible, unoccupied, orthogonally adjacent traversable land (Grassland, Farmland, Forest, Desert or Swamp). No placement on water, bridges, mountains, landmarks, buildings, other units, another deployable or active terrain project. Ordinary construction/terraforming cannot overwrite them. No strategic-deposit restriction remains because there are no deposits.

| Improvement | Placed by | Cost | When active | Damage / effect | Persists? |
|---|---|---|---|---|---|
| Barricade | Worker with Barricade Construction | 2 Wood | Beginning of owner's next turn; one-turn Worker project | 1 HP, ends remaining movement | **Yes, until dismantled** |
| Mechanical Trap | Trapper | 1 Metal + 1 Tool | Beginning of owner's next turn | 2 HP, ends movement, immobilizes through target's next owner turn | No; consumed on first trigger |
| Timed Bomb | Bombardier | 2 Explosives | Detonates at END of owner's next turn | 6 HP to center and four orthogonal cells, units and buildings | No; consumed on detonation |

All placement consumes the actor's remaining actions; Barricade locks Worker until completion, with cancellation on Worker death. Mechanical Trap and Bomb are independent after placement; losing their placer does not cancel them. Retain existing elimination cleanup of deployables and due-bomb batch semantics.

**Ownership-independent physical hazards: all three effects apply to units of every player, including the owner, teammates and enemies.** No friendly immunity to barricades or mechanical traps. Bomb damage also applies to every affected building, including own HQ. Ordinary directed attacks and Ballista reactions remain enemy-targeted. All ground units (organic or mechanical) trigger ground hazards; ships do not enter these land tiles. No terrain cover, Guardian interception or counterattack against hazard damage.

### 8.2 Barricade (permanent visible trap)

- Visible to all players whenever its tile is visible; remembered under fog. Owner knows its own barricades at all times.
- Every eligible entry deals exactly 1 HP, then consumes all remaining movement. Multiple separate units entering it each take damage; repeat entries on different turns also trigger it. It is not consumed and has no HP or ordinary attack target. No damage simply for standing on the tile, for leaving it, or for a turn reset. Surviving units may use a legal non-movement action afterward. No next-turn immobilization.
- Worker with **Barricade Dismantling** can remove friendly or enemy barricade from an orthogonally adjacent tile. Free, immediate, consumes all remaining movement/actions, no material refund, no damage to dismantling Worker. Does not require Barricade Construction. Not available innately: final agreed skill price is 5 Wood + 1 Ore at Builders' Guild. Barricade construction skill is 6 Wood + 2 Ore.
- Do not silently make barricade owner-safe, disposable, or an impassable wall. Keep existing legal terrain entry and step-by-step movement handling. A cheap permanent obstacle is intentionally a threat, but a basic trained Worker must be able to clear it without ever stepping onto it.

### 8.3 Mechanical Trap (concealed stronger hazard)

- Always known to owner; concealed from other players until detected, even in fog-disabled games (except explicit omniscient debug mode). Preserve Scout/Watchtower detection, known/stale snapshot and re-detection behavior. Scouts and Watchtowers detect concealed objects in their full visibility radius. Ordinary sight alone does not reveal them.
- On first eligible armed entry by **any** ground unit, deal exactly 2 HP; consume trap even if it kills target; stop movement and immobilize survivors through end of their next owner turn. Non-movement actions remain legal if not otherwise disabled. No damage on merely standing when trap arms. Do not refresh an existing active immobilization.
- Trappers can disarm known friendly/enemy mechanical traps; Workers need Mechanical Traps skill. Adjacent, free, immediate, consumes action and movement, no refund. No automatic disarm while crossing. No remote immobilization command on Trapper; no other units gain it.

### 8.4 Timed Bomb

Preserve the complete v3 timed-bomb design, changing only ammunition resource to Explosives and making friendly-fire semantics explicit across all hazards. Bombardier places on legal adjacent tile; detonation due at end of its owner's NEXT turn (not current turn or start of next). The blast is exactly the center plus four orthogonal neighbors (Manhattan radius 1), 6 HP each to units AND buildings of every player; no diagonals, falloff, cover, interception or immunity. No terrain/deposit changes, no destruction or chain-trigger of other bombs or improvements. Resolve simultaneous damage within one blast, sequential independent blasts in stable placement order; overlapping blasts each deal full damage. Complete all due blasts even if an earlier one destroys owner's HQ; then evaluate elimination/victory according to existing rules. No direct attack, no instant detonation or contact mine.

Bombs concealed until detected, owner always knows them. Bombardier disarms known own/enemy bombs; Worker requires Demolition Engineering. Adjacent, free, immediate, no refund. Show timer/footprint and warn about own assets in blast. Preserve fog-safe stale knowledge and exactly-once save/reload behavior.

### 8.5 Movement preview, fog and tactical counterplay

Make pathfinding and movement execution distinguish known hazards from hidden ones. Route planning should avoid known damaging hazards of **any owner** when a safe path is available; allow deliberate crossing after a clear damage/status warning/confirmation (especially own hazards). Do not assume allied traps are safe. Prefer known safe routes; do not make unreachable assumptions based on unknown hidden objects. A barricade or armed mechanical trap must be treated as a terminal movement tile, not a pass-through in the same move. Preserve step-by-step engine events: enter tile, update fog/detection, resolve entry hazard, stop on death or movement interruption, then resolve eligible Ballista reactions for a surviving unit in stable order. No hidden hazard hints in path previews, placement rejection or AI. Known hazards can be dismantled from adjacent cells without triggering. Deployment/arming is not a movement entry event. Treat actual placement of a recruited or unloaded unit onto an armed ground hazard as entry for that hazard, with the same damage and status effects; warn for known hazards only, never leak hidden traps in prevalidation. This is an explicit edge-case default to prevent bypassing traps; it does not create a Ballista movement reaction for spawn/unload.

Keep defensive counters early: Workers clear barricades, Fighters damage Basic Walls, Siege Engines destroy Basic Walls in one attack, early counterattack helps defenders. Later defenders gain Stone Walls, traps, Guardians, Reinforced Walls and Ballista Towers. No new general attack/disarm by Fighters. Use per-round charges and existing status timing for reactions. Balance permanent barricade spam by testing actual placement time, Wood availability and dismantling; do not revert permanence or owner-neutral effects as a shortcut.

## 9. Commerce and victory

### 9.1 Independent commercial development

Market remains immediate basic trade: 3 exchange operations per owner turn, zero passive Gold. Merchants' Guild researches independent skills (Section 5). Commercial Exchange has 5 operations, better rates, and +1 Gold per turn. Commercial Harbor is coastal, +2 Gold per turn, no recruitment or separate trade allowance (not a Market). No Trade Federation. Trade uses player-global permanent individual licenses; both current and future Markets/Exchanges share licenses. Buying license does not consume an operation; buying/selling does. No market inventories, fluctuating prices, automated exchanges or player-to-player trade.

Proposed fixed trade balance below preserves ordinary Market rates for original resources. Commercial Exchange improves selected rates; all prices are expressed as resources per 1 Gold for sell (or Gold per stated buy quantity). Equal numeric buy/sell shorthand must not imply a free cycle. Test all direct and processing-mediated exchange cycles before shipping.

| Resource | License cost (Gold) | License prerequisite | Market sell | Market buy | Exchange sell | Exchange buy |
|---|---:|---|---|---|---|---|
| Wood | Free | None | 4 → 1 Gold | 1 Gold → 2 | 3 → 1 Gold | 1 Gold → 2 |
| Food | Free | None | 4 → 1 Gold | 1 Gold → 2 | 3 → 1 Gold | 1 Gold → 2 |
| Ore | Free | None | 3 → 1 Gold | 1 Gold → 1 | 2 → 1 Gold | 1 Gold → 1 |
| Planks | 4 | None | 3 → 1 Gold | 1 Gold → 1 | 2 → 1 Gold | 1 Gold → 1 |
| Bricks | 4 | None | 3 → 1 Gold | 1 Gold → 1 | 2 → 1 Gold | 1 Gold → 1 |
| Metal | 6 | None | 2 → 1 Gold | 2 Gold → 1 | 2 → 1 Gold | 2 Gold → 1 |
| Textile | 6 | None | 2 → 1 Gold | 2 Gold → 1 | 2 → 1 Gold | 2 Gold → 1 |
| Oil | 6 | None | 2 → 1 Gold | 3 Gold → 1 | 2 → 1 Gold | 2 Gold → 1 |
| Herbs | 6 | None | 2 → 1 Gold | 3 Gold → 1 | 2 → 1 Gold | 2 Gold → 1 |
| Tools | 10 | Advanced Commerce | 1 → 1 Gold | 3 Gold → 1 | 1 → 1 Gold | 2 Gold → 1 |
| Equipment | 12 | Advanced Commerce | 1 → 1 Gold | 4 Gold → 1 | 1 → 1 Gold | 3 Gold → 1 |
| Explosives | 10 | Advanced Commerce | 1 → 1 Gold | 5 Gold → 1 | 1 → 1 Gold | 4 Gold → 1 |

All licenses require an operational owned Market or Commercial Exchange for purchase. Gold is the exchange medium, not a license. Oil and Herbs can always be bought with their ordinary licenses even on maps with neither terrain. No old 30/40 Gold Strategic/Specialized licenses in new games. Improve exchange rates only where the economy remains non-exploitable; include mixed-market and accelerated-processing cases in tests. Passive Gold earned normally from Exchange/Harbor or Trading Post is intended economic income, not arbitrage.

### 9.2 Great Monument and victory

Replace Monument cost with this fixed proposed initial recipe:

| Resource | Amount |
|---|---:|
| Planks | 25 |
| Bricks | 30 |
| Metal | 20 |
| Textile | 15 |
| Tools | 15 |
| Equipment | 10 |
| Gold | 50 |

No Mechanisms, Oil, Herbs, Explosives or removed goods are required. Economic victory measures broad ordinary economic development; all players can pursue it without desert/swamp or specialized imports. Oil/Herbs can still help indirectly. Keep one Monument (16 HP, ordinary placement, no mandatory all-guild requirement), five consecutive complete rounds of survival after completion. This recipe is much cheaper than the old 22-resource Monument in terms of advanced goods; compare victory timing and raise ordinary requirements if playtests show premature economic wins. Do not add a fourth victory type or technology-based victory.

Military victory: preserve HQ elimination, Siege Engine and timed bombs as building-damaging weapons; Fighter's only building exception is Basic Wall. Territorial victory: only Scouts with Cartography may capture, one uninterrupted owner-turn interval; learned Mountaineering is separate, not necessary to capture accessible landmarks. Preserve existing landmark benefits, ownership retention, round-based countdown and thresholds (3/5/8/12 landmarks → 2/4/6/9, or tested repository equivalent). For a 5-landmark map, control 4 for five uninterrupted complete rounds, independent of player count. Reset countdown immediately when threshold lost; partial rounds do not count. Preserve existing public victory indicators, no hidden map coordinates exposed, elimination/tie rules. No extra victory counters.

## 10. UI, assets, engine integration and migration

### 10.1 UI and art

Keep the current gameplay layout and art direction. Adapt HUD to 13 resources (compact icons and stock; use existing wrapping/grouping as suitable; no requirement to fill the former 22 slots). Remove stale resource icons, deposit overlays, old license and capability nodes from all menus. Long-press tooltips must explain natural sources, exact production rates, mode, action costs, requirements and reasons unavailable. Show Oil/Herbs in the natural-resource group, not a rare category. Update building list and Unlock Map to show actual skills and their source facility; visually distinguish available, unaffordable, locked, developing and learned. Keep icon-first layout and clear mobile touch targets; no huge new text-heavy modal required.

Guild selection should show its learnable skills, cost, prerequisites and one-turn duration, active research and learned marks; explicit Learn action, not immediate on build. Research completion must be reflected in relevant unit/building menus and tooltips. Production mode selector: paused/normal/accelerated, projected yield, Oil spent, starved indicator. Trade UI displays actual local rates, shared license and remaining exchanges. Remove Trapper remote action everywhere. Add Worker swamp drain, mountain demolition, Herb-assisted work variants and disarm skills. Use visible hazard warnings, owner-neutral danger marks, single-use vs permanent distinction, exact trap/attack damage and ammo previews. Preserve fog-safe tooltips and bot animations. Reuse supplied sprites where possible; preserve tint masks, wall/bridge connection variants and centered grid scaling.

### 10.2 Engine changes and ordering

Use existing deterministic command validation. Add or adapt `StartResearch(facilityId, skillId)`, `SetProductionMode(buildingId, mode)`, terrain project actions and updated hazard handling; no direct UI/bot mutation. All costs and capability checks authoritative. Remove stale `Immobilize(trapperId, ...)`, legacy deposit lookups and old resource consumers from live command paths. Maintain registry-driven resource/cost vectors and state versions; validate references in tests.

Beginning of owner turn: retain existing ordering where compatible; complete due research once, before any actions/menus relying on it; finish valid construction/recruitment/projects, capture and trap activation according to existing timing; recompute assignments/visibility; process income and production deterministically; reset per-turn allowances, preserving disabled/immobilized effects. End turn: resolve due bombs exactly once before handover/victory; advance round countdowns and per-round reactions once per completed round. Do not advance research twice on app reload or turn skip. If current order differs, preserve tested semantics and document integration order.

One-step undo must include research starts, skill state where relevant, mode changes, paid ammo, terrain projects, hazard damage/removal, statuses and other command effects atomically. Preserve no-undo when new hidden information is revealed, no across-turn undo, and no undo of end-turn bomb batch. Keep save/load and hot-seat handoff fog isolation; no visual flash of other player's state.

### 10.3 Save compatibility and migration

Inspect actual schema first. Bump schema version; keep a recoverable original backup/export before migration. Never regenerate a saved map or quietly discard an active game. Preserve current player, round, map terrain, retained buildings/units, passengers, HP, landmarks, timers, victory progress and valid projects. The following migration policy is an implementation default for legacy v3 games; document any actual repository-specific adaptations and display a one-time migration notice.

- Remove old deposit overlays from actual terrain and remembered fog snapshots, leaving terrain itself unchanged. Recompute extraction assignments only using appropriate observer knowledge for UI. Oil and Herbs stock retained; terrain becomes the only source going forward.
- Map old Munitions stock to Explosives 1:1, and Medicine to Herbs 1:1, Precision Instruments to Tools 1:1, Reinforced Alloy to Metal 1:1. Convert remaining removed resource stock (Crystals, Spices, Tungsten, Pearls, Luxury Goods, Jewelry) to Gold 1:1 as a one-time legacy compensation. No runtime exchange option for these conversions. Initialize missing stock to zero. This migration is deliberately approximate; never apply it twice.
- Rename Oil Refinery to Explosives Factory and Apothecary's Guild to Herbalists' Guild; preserve position, HP capped at appropriate max, operational status. Precision Workshop stays but loses old recipe. Old processing toggles become Normal/Paused; no legacy automatic acceleration. Removed buildings: retire from board, give a deterministic one-time refund of paid retained ordinary construction inputs if reliably recorded (otherwise use documented old fixed recipe and map removed inputs using same stock-conversion rule). No duplicate refund. Resolve pending orders/projects referencing removed buildings explicitly with a documented refund or cancellation; never create ghost occupants or invalid resources. Preserve paid valid recruitment and already constructed Monument without retroactive new recipe charges. Keep existing victory countdown.
- Preserve already learned capabilities from old saves by granting equivalent new skill IDs, including skills previously auto-granted by guild completion. Legacy Barracks wall unlock maps to Basic Fortification; old Worker barricade capability maps to both Barricade Construction and Barricade Dismantling; old Engineering Guild maps only its existing equivalent skills, not new mountain/swamp/Herb abilities. Old explorers' capture/mountain unlocks map separately. Old advanced unit unlocks map to the appropriate new skills so existing armies remain playable. Do not automatically grant new skills on construction in fresh games. Old Strategic Trade license maps to Oil and Herbs individual licenses; Specialized Goods license maps to Explosives license; keep other retained licenses. Respect paid legacy access rather than charging again.
- Active bombs and armed traps remain and use new rules; warn that friendly units now trigger ground hazards. Remove obsolete Trapper remote immobilize action; existing status on a unit may expire normally. Keep stable timing and no duplicate detonation. Existing Basic Wall HP capped at 4; already damaged walls do not heal. Convert old research-free capabilities and pending orders consistently, preserve backup.
- Handle older or incomplete save versions defensively. If a safe migration is impossible for a particular version, retain original backup and show clear error/export option; do not silently reset. Add fixtures and round-trip tests. New saves must contain no removed IDs except migration metadata/history needed for compatibility.

## 11. Bots, strategy and balance validation

Update all bot personas and planning logic to use new resources, terrain sourcing, learnable skills, prices, ammo, permanent hazards and owner-neutral movement effects. Human and bot commands share validation, costs and fog knowledge. No hidden map/deposit/occupancy inspection. Do not leave bots targeting removed buildings, researching already learned skills, using deleted Trapper immobilize or walking freely across own traps. Bots can prioritize separate research catalogues, plan required resource chains, trade for missing Oil/Herbs, avoid starvation, select Oil acceleration when useful and stock ammunition before attack. Preserve existing observable playback and deterministic seeding.

Suggested strategy paths (not mandatory sequence; account for farmland scarcity and coast):

| Strategy | Illustrative build/research order | Goal |
|---|---|---|
| Early rush | Lumber Mill / food → Barracks → Fighters → Mine → Workshop → Siege Engine → cheap Defensive Combat as needed | Attack before advanced industry; no processed-resource mandatory cost |
| Early defense | Lumber Mill/Mine → Builders' Guild → Basic Fortification or Barricade Construction → walls/barricades → Training Grounds if recruiting Fighters | Delay rush without military recruitment |
| Counter-defense | Builders' Guild → Barricade Dismantling → Worker escorted by Fighters; Siege Engine for walls | Clear passages; no need to learn construction first |
| Fortifications | Ordinary industry → Engineering Guild → Masonry/Fortress skills → Fortification Guild → Defensive Artillery/Reinforced Construction → towers/walls | No Oil, Herbs or military building dependency |
| Exploration | Scout → Cultivation if necessary → Weaver, Sawmill, Smelter, Toolmaker → Explorers' Guild → Cartography, Mountaineering as needed → transport/bridges | Territorial victory, no military production requirement |
| Industry | Basic extractors → processing → Toolmaker/Armory → Oil Well or Oil imports → accelerate useful buildings | Space-efficient production and economic flexibility |
| Demolition | Basic industry → Engineering Guild → Demolition Engineering → Oil Well/imports and Explosives Factory → Explosive Warfare or Controlled Demolition | Bombardier or mountain passes |
| Medicine | Herb Garden/imports and Weaver → Herbalists' Guild → Medical Infrastructure or Herbal Medicine → Field Hospital/Apothecary | Support and disabling |
| Precision | Ordinary industry → Engineering Guild → Precision Workshop → Precision Engineering → Sentinel | Advanced ground warfare without rare geography |
| Naval | Coast/food → Planks, Metal, Textile → Shipyard → transport; Armory and Explosives supply for Warships → navigation if useful | Maritime mobility and sustainable area warfare |
| Commerce | Market → sell surplus → Sawmill/Masonry → Merchants' Guild → chosen commercial skills → Exchange and/or Harbor | Gold, better trade and imports |

Record representative build-order timing for early Fighter vs Basic Wall/barricade, siege rush vs counterattack/clearing, and advanced offense vs Ballista/fortifications. Use actual starting economy, turn order, placement, construction time and learning delay, not merely count building prerequisites. Keep existing map fairness and victory rules; use valid seeded maps with different terrain distributions. Ensure defense can be established before comparable attackers' advanced threat if the defender prioritizes it; early rush should still threaten unprepared players. This is a balance target, not a guaranteed result without testing. In particular, if the Ballista path is slower than Bombardier/Warship on typical starts, tune provisional industrial costs/prerequisites or offensive readiness timing while preserving cheap Fighter/Siege access. Avoid artificial mandatory defense skills for attackers. Check permanent barricades don't make a full perimeter unbeatable; trained Worker dismantling should remain accessible. Test economic victory pacing after cheaper Monument and new passive income/acceleration.

## 12. Acceptance tests and delivery checklist

Add focused automated engine tests and, where possible, UI smoke tests using existing test runner. At minimum:

1. **Registries:** exactly 13 active resources, 39 building types, 12 units; no removed resource/building/skill in active recipe, UI, bot action or map generator. All recipes, skill IDs, prerequisites and asset keys resolve; no cyclic mandatory dependency. Reachability check for every skill/unit/building with valid geography and trade; all three victories possible without desert/swamp (transport/maritime structures require water as intended).
2. **Extraction:** Oil from assigned adjacent desert only, Herbs from assigned swamp only; visible source prerequisite, exclusive assignment, reassignment when building/terrain changes; desert construction and swamp drainage remove availability; old forest herb/mountain deposits gone; fog-safe forecasts.
3. **Processing:** normal, paused, accelerated, insufficient ordinary inputs, insufficient Oil, partial opportunity, factory's additional Oil cost, deterministic ordering, no negative stock, exact forecast/actual agreement; mode saved/loaded and undone. Cannot accelerate extraction or research.
4. **Research:** construction alone grants no learned skills; starts deduct exact cost, requires correct facility and prerequisites, one-turn timing, duplicate prevention, independent choices, parallel distinct guilds, destruction before completion cancels, learned skills persist, no double completion on reload, undo restores cost/pending state. New players cannot place wall/barricade or dismantle until relevant individual skill. Exact Builders' Guild and skill prices; all three cost 25 Wood + 5 Ore inclusive. No Barracks prerequisite.
5. **Combat:** Fighter 2 damage to Basic Wall only; 4-HP wall destroyed in two ordinary attacks and one Siege Engine strike; stronger structures immune to Fighters; cheap counterattack learned, not automatic. Guardian/Apothecary/Sentinel/Ballista existing rules unchanged; all removed resources replaced; Warship valid attack consumes 1 Explosive and invalid attack consumes none; no ammo means no fire, no building damage; friendly splash retained. Trapper remote immobilization unavailable via any command.
6. **Hazards:** permanent barricade repeatedly deals 1 to own/enemy ground units on entry and stops movement; does not hurt stationary unit; remains until dismantled; skill-gated Worker removal from adjacent tile with no damage/cost/refund and both ownerships. Mechanical trap deals 2 to either ownership, consumed once even on death; survivor immobilized through next owner turn; friendly path warnings and known-vs-hidden behavior. Bomb timer and exact 6-damage cross, own buildings/units, overlapping sequential blasts, disarm, no duplicate detonation, no accidental trigger by stationary unit. Verify no cover/Guardian protection from hazards. Test pathfinding, movement interruption, undo and fog memory.
7. **Terrain skills:** normal and Herb-assisted cultivation/reforestation costs/durations; fieldcraft cost; drain removes Herb source; demolition removes Ore source and opens pass, forbids occupied/landmark tiles, no collateral damage; project cancellation, disabled Worker and fog handling. No bridges overwritten by traps; water remains water.
8. **Commerce:** ordinary rates/allowances/licenses, improved Exchange rates, passive income, no negative stock or profitable conversion loops (including mixed facilities, accelerated batches and all new resources); Oil/Herbs importable with basic individual licenses when terrain absent; no old category license in new games.
9. **Victory/map:** fair generation across seeds, sizes and player counts; no deposit overlays, viable basic starts and sparse farmland; independent Cartography vs Mountaineering; Scout-only capture; exact five-full-round holds, resets on loss, Monument revised cost, no fourth victory. Verify existing Monument survives migration without recharging.
10. **Persistence/UI/bots:** legacy migration fixture(s) with removed buildings/resources, pending orders, learned capabilities, hidden traps and timed bombs; backups, exact-once conversion, round-trip saves; all tooltips/resource lists/Unlock Map updated; no ghost IDs or hidden leaks; complete bot-vs-bot games with multiple personas and deterministic command validation; mobile screen and offline build smoke test.

### Implementation sequence

1. Inspect baseline and record actual registries, tested values, save format and any conflicts with this spec.
2. Centralize updated resource and skill definitions, migration mapping, production recipes and construction/recruitment catalogue. Remove obsolete dependency references. Write reachability and registry tests.
3. Replace deposit logic/map generation/extraction; implement Oil modes and updated production/trading, then research state and UI commands.
4. Integrate skill-based construction and abilities, Worker projects, hazard rules, combat/ammo and defensive progression. Update victory cost.
5. Update assets, HUD, tooltips, construction/recruitment/research UI, Unlock Map and bots. Preserve existing styling and all unaffected features.
6. Run targeted tests, full tests, build and representative simulated/playtested strategy runs. Fix regressions. Document provisional balance changes and any tests not run.

### Deliverables

- Working code in the existing repository, not a fresh project.
- Updated configuration, UI, asset mappings, bots, migration, tests and README/design reference.
- Concise changelog showing what changed from v3, exact implemented resource/building/unit/skill counts, new control instructions, compatibility behavior and any departures from this spec.
- Report actual test commands and results, build status, strategy timing observations, and outstanding blockers. Do not claim tests passed unless executed. Do not modify unrelated gameplay or art merely to satisfy speculative improvements.

**Definition of done:** A new game uses a coherent 13-resource terrain-driven economy, affordable early aggression and countermeasures, manually learned one-turn technologies, owner-neutral permanent barricades and concealed traps, independent commerce and all three existing victory paths. The old 22-resource system is absent from live gameplay. Existing saves are migrated or preserved safely with an explicit compatibility explanation. The game still works offline on Android and the existing development workflow remains intact.
