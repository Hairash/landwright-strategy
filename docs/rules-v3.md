# V3 rules and configuration

The numerical defaults follow `brief-v3.md`. IDs are centralized in `src/config/balance.ts`: `instruments` means Precision Instruments, `luxuries` means Luxury Goods, and `alloy` means Reinforced Alloy. Original seven units remain; Guardian, Trapper, Bombardier, Apothecary and Sentinel bring the total to twelve. All game resources have a direct construction/recruitment use.

All fixed construction/recruitment costs and processing batches are tabulated in [balance-v3.md](balance-v3.md).

## Geography and resources

Grassland/Desert support ordinary buildings. Forest/Farmland/Swamp/Mountain/Water do not. Extractors stand adjacent to source cells. Deposits, deployables, bridges, landmarks and occupancy prevent ordinary building placement; normal visibility and enemy-building exclusion still apply. Coastal buildings accept grassland/desert adjacent to underlying water.

Ground entry costs: grass/farmland/desert/bridge 1, forest 2, swamp 3. A unit with a lower full allowance may make one adjacent expensive entry, spending all movement. It cannot do that after moving. Mountain entry is only for Explorers Scouts (cost 1); naval units use water (1). Forest units and mountain Scouts reduce ordinary direct damage by 1, minimum 1. Splash, bombs, traps and statuses ignore cover; buildings never receive cover.

Desert/swamp occur in coherent fields outside protected start areas. Deposits are deterministic seeded overlays, renewable and exclusive per cell. Crystal/Tungsten: mountain; Oil: grass/desert; Spice: grass; Herb: forest/swamp; Pearl: coastal water with buildable adjacent land. Target counts are 6–10 / 10–16 / 18–28 / 30–45 for map widths 12/16/24/32. Each start receives a nearby specialization opportunity. Feasibility uses weighted travel with unlocked Scout mountain travel and costly plausible water access. Candidate placement preserves at least one extractor site for every earlier deposit; bounded exhaustive fallback supplements bounded random placement. Not every resource is guaranteed on every map.

Basic and rare extractors share one deterministic claim set, ordered by completed building ID. A Mountain claimed by a Mine cannot simultaneously supply a Crystal/Tungsten Mine; Forest competes between Lumber/Herb extraction; Water competes between Fishery/Pearl Collector. Rare output is 1 per assigned tile. Deposit terrain cannot be terraformed. Workers cannot create deposits; bridges preserve Pearl deposits. Farmland stays sparse. No hidden soil fertility or resource depletion exists.

Processors perform one whole enabled batch on the owner's beginning-of-turn production phase. Extraction/landmark/commercial income comes first, original intermediate stages next, six advanced recipes last. Later stages may use newly produced inputs. Paused/starved buildings consume nothing; projections use the same production function and known assignments. Each processing building has an independent toggle.

## Capabilities, units and defenses

Completed infrastructure grants permanent player capabilities; demolition does not revoke them. Local production/recruitment requires the operational building. Alloy Forge unlocks Reinforced Walls and Fortification Guild; Fortification Guild unlocks Guardian recruitment and Ballista Towers. Engineering adds Trappers, barricades and Worker disarming. Oil Refinery unlocks Bombardiers. Precision Workshop locally recruits Sentinels; Apothecary Guild locally recruits Apothecaries and unlocks Hospitals. Luxury Workshop/Jeweler unlock Commercial Exchange/Harbor. Scout capture and mountain travel require Explorers Guild; Training Grounds grants counterattack only.

Each unit may move then perform one active attack/ability; the active action ends remaining movement. Disabled units cannot act or react. Passengers have no map position, vision, detection, abilities or protection. Mechanical units resist Apothecary disable and cannot receive organic healing; ground mechanical units remain vulnerable to immobilization/traps. Deployed/working/immobilized/disabled units cannot board. Immobilized/disabled passengers cannot voluntarily unload. Destroyed transports lose their passengers.

- **Guardian:** no attack. One automatic interception per global round for an orthogonally adjacent allied unit. Lowest eligible ID wins. Redirect Fighter, Ballista and Sentinel direct damage once, then apply the recipient's cover. No chaining, overflow, or unharmed original-target counterattack. No interception of Warship area damage, bombs, traps or statuses. Disabled/loaded/spent Guardians cannot protect; immobilized Guardians can.
- **Trapper:** no direct attack. Immobilizes a visible enemy ground unit within distance 2 through the end of its next owner turn. No stacking/refresh; ships immune. Immobilization blocks movement/boarding/unloading, but permits attacks, abilities and reactions. Trappers deploy/disarm mechanical traps.
- **Apothecary:** no direct attack. Disable a visible organic enemy within distance 2 through its next owner end-turn, followed by one complete owner turn of disable immunity. Or heal an adjacent organic ally 2 HP for 1 Medicine, capped at max HP. No mechanical healing/status removal/action restoration. Disabled Worker projects pause.
- **Sentinel:** deploy facing N/E/S/W, spending the action; fire only on later turns. Manual shot is 5 base damage to the first enemy unit along an unlimited orthogonal ray. Every ray cell must be currently visible. Any building, mountain, friendly unit, grey fog or unexplored cell blocks the ray. No building damage, piercing, automatic shots or friendly fire. Guardian/cover apply. Reorient/undeploy spend the action and all movement. Immobilization permits firing; disable does not.
- **Bombardier:** no direct attack. Only delayed bomb placement and bomb disarming. See timing below.
- **Ballista Tower:** completed building, range 2, base direct damage 2. One shot per global round when an enemy enters a new in-range cell during movement and is visible to tower owner. Ground/naval targets; no recruitment/unloading/stationary trigger. Stable tower ID order; dead targets do not waste further shots. Guardian/cover apply. Surviving units continue movement.
- **Field Hospital:** manual adjacent organic heal 2 HP for 2 Food + 1 Medicine, once per hospital per owner turn. No mechanical healing or status removal.
- **Reinforced Wall:** passive 18 HP blocker. Original walls, stone walls and forts remain cheaper alternatives.

Guardian/Tower reaction charges initialize at creation/completion and reset once at global round rollover, not on every owner turn. Status timing uses explicit per-player owner-turn indices. Sight/detection remains passive even for disabled Scouts.

## Deployables and bomb timing

One deployable per cell, separate from unit/building occupancy. Place from an orthogonally adjacent, visible cell onto unoccupied traversable land. No buildings, other units, rare deposits, landmarks, bridges, mountains, water or other deployables at placement. Once present, ground units can enter; deployables do not stack with each other. Ordinary construction/terraforming cannot overwrite them. Placement pays immediately and consumes the unit's action/movement.

| Overlay | Placer / cost | Activation / effect | Removal |
|---|---|---|---|
| Barricade | Engineer Worker / 2 Wood | Stationary one-owner-turn project; then every entry spends normal terrain cost and ends movement, including own units | Engineer Worker |
| Mechanical trap | Trapper / 1 Metal + 1 Tool | Arms at next owner beginning; first enemy ground entry takes 1 HP, stops and immobilizes through next owner turn; consumed | Trapper or Engineer Worker |
| Timed bomb | Bombardier / 2 Munitions | END of owner's next turn; five-cell cross, 6 HP to each affected unit/building | Bombardier or Engineer Worker |

Removal is immediate, adjacent, known/currently visible, consumes the action, with no material refund. Own/enemy deployables may be removed by the authorized unit. Cancel/death removes an unfinished Worker barricade. Moving/killing a Trapper/Bombardier does not cancel independent traps/bombs.

**Bomb placed on owner turn N does not explode at end N, during opponents' turns or beginning N+1. It explodes only at END N+1.** The owner can move away on N+1. Blast is exactly center + four orthogonal neighbors, clipped at edges, every affected cell 6 damage. Friendly fire, cover/Guardian/status immunity ignored, buildings under construction included. Passengers die only if their transport is destroyed. No diagonal damage, terrain/deposit/bridge/deployable destruction, contact trigger, remote detonation or chain reaction.

Resolve due bombs separately, sorted by placement owner-turn then stable ID. A 16 HP building hit twice has 4 HP; a third destroys it. Damage within each blast is simultaneous. Finish every due blast before HQ elimination cleanup or victory/handover, even if an earlier blast destroys the bomb owner's HQ. All HQs destroyed in that batch is a deterministic draw. Remaining deployables of an eliminated player are removed after the batch. The entire end-turn transaction commits atomically; save/reload cannot replay half the batch.

## Fog and observations

Three visibility states remain. Scouts see/detect radius 4. Operational Watchtowers see/detect radius 4 on land/water. Lighthouses see water radius 7 and land radius 2 without trap detection. Other sight remains unchanged, including ships 3 and ancient controlled towers 5.

Trap/bomb concealment is independent of terrain fog, including fog-disabled games. Detection uses the full Scout/Watchtower sight radius. Passengers and unfinished towers do not detect. A detected object remains observable while its cell stays visible; when grey, only a stale snapshot remains. Removing/replacing a hidden object cannot update that stale snapshot. A replacement with a different ID requires fresh detection. Barricades are public while visible. Bot placement highlights, forecasts, paths and tooltips use observer knowledge. All-bot spectator presentation is the explicit omniscient debug view.

Movement resolves each actual tile: entry, vision/detection refresh, trap, surviving-unit Ballista reactions, then onward movement if still permitted. Known barricades are terminal in path previews. Known traps/tower ranges mark risk; hidden hazards are not pathfinding information. Observation of an actual hidden trap trigger prevents undo.

## Trade, Monument and capture

Ordinary Markets have 3 buy/sell batches per owner turn; Exchanges have 5 and produce 1 Gold. Commercial Harbors produce 2 Gold, without recruitment. Licenses are permanent/shared across markets, never consume a batch, and require no local deposit. Merchants Guild permits Strategic Trade (30 Gold) and Specialized Goods Trade (40 Gold), independently. Rare raw imports cost 15 Gold each and sales yield 3; advanced imports cost 25 and sales yield 5. Original base rates remain; imported-input recipe loops are not profitable.

The single Great Monument costs 25 Planks, 30 Bricks, 20 Metal, 15 Textile, 15 Tools, 10 Equipment, 8 Instruments, 8 Munitions, 10 Luxuries, 8 Alloy, 8 Medicine, 8 Jewelry, 50 Gold. No raw resources or infrastructure checklist is required. Imports suffice on maps lacking deposits. Existing built/pending Monuments are not charged retroactively. Five-complete-round survival/control countdowns remain.

Only an Explorers Scout captures a landmark by continuously occupying it until its next owner beginning. Movement, boarding or death interrupts; returning starts a fresh interval. Disable pauses completion, immobilization does not. Other units may block/defend but cannot capture. Ownership persists after departure. Existing bonuses/thresholds/round countdowns remain. Scout/transport territorial victory requires no Barracks/Training Grounds.

## Saves, undo and compatibility choices

Save version is 3. Migration retains terrain, entity IDs, stocks, transport contents, permanent abilities, already-owned landmarks, pending recruits, camera views and victory progress. New resources start at zero; no biomes/deposits are scattered into old maps. Unit category is derived from type. New timers/statuses/deployables/reaction flags initialize safely. Obsolete Fighter capture attempts are canceled. Old campaigns use V3 fixed recipes/rules after migration; the explicit legacy generator exists only for regression fixtures. Paid pending recruits retain their historical paid cost, so cancellation refunds the old payment rather than the new recipe. Old capture-practice scenarios restart; completed tutorial progress remains.

Before migrating an old autosave, preserve its raw value once in IndexedDB slot `pre-v3-autosave`. Valid old JSON imports preserve the raw value in `pre-v3-import`. The existing campaign slot remains `autosave`; tutorial data is separate. Old project source/APK is backed up privately at `~/verdant-frontiers-backups/2.1.2.tar.gz`. No actual user save was edited during development.

Successful human commands are atomic, with one eligible same-turn undo restoring costs, statuses, timers, HP, deployment, reactions, transport and captures together. New hidden information blocks undo. End-turn batches, bot turns, turn changes and game-over clear undo. Animation never advances simulation timers or causes damage.

Two wording deviations preserve explicit requests made while developing the existing game: the Android activity remains **portrait**, and each player restores their **saved camera**, rather than reverting to the brief's presumed landscape/Fit baseline. Pure Fortification Guild construction is restricted after learning its capability, while productive workshops may be duplicated. Numerical gameplay defaults otherwise follow the brief. Competitive balance is provisional; see the executed simulations and verification report.
