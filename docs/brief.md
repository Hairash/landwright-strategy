# Turn-Based Economic Strategy Game — Codex Implementation Specification

## 1. Objective

Create a complete playable mobile-first turn-based strategy game combining spatial economic production, terrain modification and simple tactical warfare. Aim for board-game accessibility, interesting geographical decisions, minimal micromanagement and 20–40 minute matches. Support economic, military and territorial strategies. Implement a finished playable game rather than just a prototype or plan.

## 2. Development environment

Development takes place using Codex directly on Android through Termux. Use TypeScript, Vite, HTML Canvas for map rendering, HTML/CSS for UI, lightweight dependencies, a Termux-compatible test runner (Vitest or Node-based alternative), IndexedDB and an offline-capable PWA. Inspect the actual environment first and avoid dependencies requiring unsupported native binaries; if Vite's native dependencies fail, use a compatible pure-JavaScript/WASM alternative or lightweight static development server and bundler. Document any substitution.

The game must run locally on the phone, be installable as a standalone PWA, prefer landscape, work offline after installation, and deploy to GitHub Pages with correct relative asset paths. Keep future Capacitor/APK packaging possible, but do not require Android Studio, Android SDK, Gradle, Docker, Godot or a desktop. No backend, accounts or networking. Provide setup, development, test and build commands. Use localhost for local secure-context PWA testing and HTTPS for deployment.

## 3. Game modes

Support 2–4 players, each independently human or bot. Enable single-player, hot seat, mixed matches and bot-only simulations. All use identical engine rules. Show a handover screen between human players. Factions differ only in color.

## 4. Map and occupancy

Use seeded procedural square maps: 12×12, 16×16 (default), 24×24. Generate coherent forests, mountain ranges, lakes and farmland clusters. Ensure reasonably balanced starting positions, access to essential resources, separation of headquarters, traversable land connections between headquarters and reachable landmarks. Include interesting bottlenecks.

**Strict occupancy invariant: each tile may contain either one building or one independently positioned unit, never both.** Empty tiles are allowed. Under-construction buildings also occupy tiles. All buildings, friendly or enemy, block unit movement and pathfinding. No stacking or passing through occupied tiles. Transport passengers are stored inside the transport entity and have no independent map position. Landmarks are separate map features that may share a tile with a unit but never a building.

Use orthogonal adjacency and Manhattan distance. The whole map is visible; do not implement fog of war yet, but allow future visibility rules.

## 5. Terrain

| Terrain | Movement cost | Construction | Purpose |
|---|---:|---|---|
| Grassland | 1 | Yes | Standard terrain |
| Forest | 2 | No | Wood |
| Farmland | 1 | No | Food |
| Mountain | Impassable | No | Ore |
| Water | Impassable | No | Obstacle |

Workers can transform grassland, forest and farmland, but not mountains or water.

## 6. Resources

Global player stockpiles: wood (construction), food (living units), ore (raw material), metal (advanced equipment), gold (economic victory). No physical delivery, warehouses, storage limits, taxes, population or upkeep. Show stock and expected income/consumption per turn.

Starting stock: 15 wood, 10 food, 0 ore, 0 metal, 0 gold. All numerical values are preliminary and centrally configurable.

## 7. Spatial production

Extraction buildings produce resources from orthogonally adjacent suitable terrain. Each resource tile supplies at most one eligible extraction building, assigned to the earliest constructed eligible building using stable deterministic ordering. Reassign when a building is destroyed or eligibility changes. Resources are renewable and not depleted. Terrain changes automatically affect production. Highlight assigned tiles and show exact expected output before construction and on selection.

## 8. Buildings

| Building | Cost | HP | Function |
|---|---|---:|---|
| Headquarters | Starting only | 16 | +2 wood and +2 food per turn; recruits workers |
| Lumber mill | 6 wood | 4 | +2 wood per assigned adjacent forest |
| Farm | 6 wood | 4 | +2 food per assigned adjacent farmland |
| Mine | 8 wood | 4 | +2 ore per assigned adjacent mountain |
| Smelter | 10 wood | 5 | Converts 2 ore into 1 metal per turn |
| Market | 10 wood, 2 metal | 5 | Manual resource exchange into gold |
| Barracks | 10 wood | 6 | Recruits fighters |
| Workshop | 12 wood, 3 metal | 6 | Recruits siege engines and transports |
| Wall | 3 wood, 1 ore | 6 | Cheap defensive obstacle |
| Great Monument | 40 wood, 30 food, 20 metal, 30 gold | 16 | Economic victory objective |

Each player starts with exactly one headquarters; no additional headquarters may be built. Losing it eliminates the player. Smelters skip production if insufficient ore exists. Markets allow up to three exchanges per turn per market: 4 wood, 4 food, 3 ore or 1 metal each convert to 1 gold. Walls cannot attack and visually connect to adjacent walls. Like every building, they block all units; their special purpose is inexpensive defensive lines. Only siege engines can damage buildings. One monument per player; notify everyone when constructed.

## 9. Construction

Construct directly through UI, without workers, anywhere visible subject to these rules: grassland only; no building, unit or landmark; Manhattan distance at least 3 from every enemy building; sufficient resources. No formal territory system. Pay immediately; buildings become operational at the beginning of the owner's next turn. Pending buildings occupy tiles and can be attacked. Owners can demolish buildings without refund except headquarters. No upgrades or construction queues.

## 10. Units

Exactly four types; no archers, scouts, cavalry or healers.

| Unit | HP | Movement | Unit damage | Building damage | Range | Cost | Recruitment |
|---|---:|---:|---:|---:|---:|---|---|
| Worker | 2 | 2 | 0 | 0 | — | 4 food | Headquarters |
| Fighter | 4 | 2 | 2 | 0 | 1 | 5 food, 2 wood | Barracks |
| Siege engine | 3 | 1 | 0 | 4 | 2 | 8 wood, 3 metal | Workshop |
| Transport | 3 | 5 | 0 | 0 | — | 6 wood, 2 metal | Workshop |

Workers only modify terrain; no attacking, construction or repairs. Fighters attack enemy units only, including transports and siege engines. Siege engines attack enemy buildings only, including walls, monuments and headquarters. Transports are non-combat ground units carrying up to three workers, fighters or siege engines, in any combination; no nested transports.

### Transport rules

A friendly unit with remaining movement can board an orthogonally adjacent transport with available capacity. Boarding consumes the passenger's remaining actions. Passengers cannot independently move, attack or work. Unload onto adjacent empty traversable tiles containing neither building nor unit. Unloaded units cannot act until their next turn. Loading/unloading do not consume transport movement. Transports obey ordinary terrain and occupancy rules. Destroying a transport destroys all passengers. Display passenger list, capacity and available actions.

## 11. Recruitment and spawn selection

Each operational recruitment building may recruit one unit per turn. The player must explicitly select an orthogonally adjacent spawn tile before confirming recruitment. Highlight valid spawn tiles. A valid tile is traversable by the recruited unit and contains neither a building nor a unit. Never spawn inside a building. If no valid adjacent tile exists, disable recruitment and explain why.

Pay immediately and store the chosen spawn coordinate with the pending order. The unit becomes available at the beginning of the owner's next turn. Revalidate the chosen tile at completion. If blocked, retain the paid pending order, show the blocked status and allow the owner to select another valid adjacent tile without paying again. Do not silently choose another tile. Retry pending orders at the next owner turn; a building with a pending order cannot accept another. If the recruitment building is destroyed, discard its pending order without refund. Bots explicitly choose valid spawn coordinates using the same commands. Each player starts with a worker on a valid empty tile adjacent to their headquarters; map generation must guarantee this.

## 12. Terrain modification

Workers act on their current tile only. Grassland → farmland: 1 turn; grassland → forest: 2 turns; forest → grassland: 1 turn; farmland → grassland: 1 turn. Free, but consumes remaining actions. Worker must remain on tile until completion and cannot move or board while working. No modifications on landmarks or building tiles. Allow cancellation; death cancels unfinished work. Display action and remaining duration. Completed changes affect production immediately. A one-turn action completes at the beginning of the worker owner's next turn.

## 13. Movement

Reset movement at beginning of owner turn. Orthogonal movement, terrain costs as above. All buildings and units block movement, regardless of ownership. Units cannot enter or pass through occupied tiles; boarding is a separate action from an adjacent tile. Use weighted pathfinding and highlight reachable destinations. Allow multiple moves within the movement allowance. No roads or zones of control.

## 14. Combat

Deterministic combat: no random damage, critical hits, armor, experience, upgrades, terrain defense bonuses or directional attacks. At most one attack per unit per turn; attacking ends remaining movement.

Only fighters attack units: orthogonally adjacent, 2 damage. A surviving defending fighter immediately counterattacks for 2 damage. Other units never counterattack. Only siege engines attack buildings: 4 damage within Manhattan distance 2, no line-of-sight checks. Walls block movement but not siege attacks. Buildings never counterattack. Destroy entities at zero HP. No healing or repairs.

Show target HP, expected damage, remaining HP, retaliation and destruction before confirming attacks. Enforce target specialization in the engine, not merely UI.

## 15. Victory

Three independently configurable conditions, all enabled by default:

- Military: destroy every opposing headquarters. Eliminated players' remaining units and buildings are removed and their landmarks neutralized. Last surviving player wins when military victory is enabled.
- Economic: construct a Great Monument and keep it alive for five consecutive complete rounds. Destroying it resets progress. Notify all players and show progress.
- Territorial: generate three neutral landmarks on traversable tiles. Fighters capture by entering; ownership persists after leaving. Control all three for five consecutive complete rounds. Show ownership and progress.

Headquarters destruction eliminates its owner regardless of enabled victory conditions. Define a deterministic terminal fallback when only one player remains even if military victory is disabled, so matches cannot become unplayable. Require at least one enabled victory condition. Advance countdowns only after complete rounds, not individual turns; reset immediately when qualifying conditions are lost. Define and document deterministic tie-breaking for simultaneous victories. Stop match on victory.

## 16. Turn structure

Beginning of owner turn: complete construction; complete terrain work; spawn pending recruits at their chosen valid coordinates; calculate extraction; collect headquarters income; process smelters in stable order; reset unit movement/actions and market/recruitment allowances. Newly unloaded units remain inactive until their next owner turn.

Action phase: any number of legal actions in any order, limited by resources and unit allowances. Build, recruit, select replacement spawn, move, attack, modify terrain, load/unload, trade and demolish.

End turn: evaluate immediate victory, save, transfer control to next active player. Advance round and evaluate countdowns after all active players complete turns.

## 17. Bots

Simple weighted rule-based AI using the same legal commands as humans, no cheating. Evaluate construction sites by production, develop wood/food income, mine and smelt, recruit workers and improve terrain, build barracks/workshops, recruit fighters/siege engines, choose adjacent recruitment spawn tiles, attack vulnerable units and buildings, protect headquarters, move toward enemy headquarters, capture landmarks and pursue economic victory. Basic transport use desirable but optional. Use weighted pathfinding, deterministic decisions and a bounded action budget to prevent loops. Execute quickly on mobile. Provide bot-only simulation mode.

## 18. Mobile interface

Landscape-first, responsive, safe-area-aware. Maximize map visibility. Main screen: resource stock and expected income, player/round, interactive map, contextual actions, End Turn, Next Available Unit, victory progress and pause/menu. Avoid large permanent panels.

Tap to select, drag to pan, pinch to zoom; tap highlighted destinations to move, targets to preview attacks, and highlighted adjacent spawn tiles to recruit. Distinguish gestures from taps and prevent browser scrolling/selection in game area. Empty tile shows suitable construction options; building shows owner, HP, production, construction and recruitment status/actions; unit shows HP, movement, actions and passengers; terrain shows movement cost and economic contribution. Explain unavailable actions.

Highlight selection, reachable tiles, valid targets, construction sites, assigned resource tiles, recruitment spawn tiles, unloading tiles and unused units. Show pending/blocked recruitment and chosen spawn tile. Provide short notifications and optional end-turn warning; do not require all units to act.

## 19. Graphics

Simple colorful illustrated board-game style: top-down square tiles, clear silhouettes, distinct terrain and ownership colors, minimal expressive animation. Avoid photorealism, 3D, clutter and tiny icons. Create lightweight original SVG/Canvas placeholder assets locally, without external services or remote dependencies. Separate rendering from rules so custom PNG sprites can replace placeholders later. Consistent dimensions, alignment and names. Prioritize readability.

## 20. Menus and persistence

Main menu: New Game, Continue, Settings, How to Play. New Game configures map size/seed, player count/controllers and victory conditions. Autosave after every successful action, including pending recruitment coordinates and replacement selections. Persist map, players, resources, units, buildings, passengers, pending orders, terrain work, current turn/round, victory progress, seed and configuration. Version save data, validate imported saves (including occupancy invariant), support JSON import/export, restore after app suspension/restart. Ensure reliable atomic persistence.

## 21. Architecture

Separate deterministic engine, UI/rendering, AI and persistence. Suggested directories: `src/engine/{state,commands,rules,economy,combat,movement,transport,map-generation,victory}`, `src/ai`, `src/config`, `src/rendering`, `src/ui`, `src/persistence`, `src/assets`, `src/tests`.

Command interface: BuildBuilding, RecruitUnit(type, buildingId, spawnPosition), SelectRecruitmentSpawn, MoveUnit, AttackUnit, AttackBuilding, TransformTerrain, CancelTerrainImprovement, LoadTransport, UnloadTransport, TradeResource, DemolishBuilding, EndTurn. Every command validates legality, ownership, resources, turn/action restrictions and occupancy; applies changes atomically and returns structured success/error. Humans and bots use the same commands; neither modifies state directly. Centralize all balance definitions. Seed randomness. Design for future fog, new terrain, production chains, naval units, specialized units, defensive structures and multiplayer without implementing them now.

## 22. Testing

Automated tests must cover deterministic balanced map generation, starting worker placement, adjacency production, resource conflicts and conversion, construction, strict building/unit mutual exclusion, movement through friendly and enemy buildings being rejected, weighted pathfinding, terrain work, recruitment spawn selection and validation, blocked pending orders and replacement selection, no spawning inside buildings, fighter/siege target restrictions, counterattacks, walls, transport capacity and loading/unloading (including rejection of building tiles), passenger destruction, turn progression, elimination, victory conditions, save/load and invalid save rejection, and bounded bot turns.

Run bot-versus-bot matches across multiple seeds to detect crashes, deadlocks, invalid states and obvious balance issues. Verify production build and offline operation where possible. Do not claim real-device or browser testing unless actually performed.

## 23. Implementation process

Inspect repository and Termux environment. Initialize if empty; preserve useful existing functionality otherwise. Maintain an implementation checklist. Implement in order: setup/map rendering; engine/turns; construction/economy; recruitment/movement/terrain; combat/walls/transports; victory/elimination; map generation/configuration; bots; touch UI; persistence/PWA; tests/fixes; visual polish. Keep runnable throughout. Do not stop at scaffolding. Make reasonable independent decisions, document assumptions/deviations and prioritize complete playable matches over unnecessary sophistication.

## 24. Deliverables

Complete source code, mobile UI, all four units and specified buildings/terrain, functional economy/combat, procedural maps, hot seat/single-player/bots, three victory conditions, persistent saves, offline PWA, automated tests, production build, README and rules/balance documentation. README must explain Termux dependency installation, local server, opening on the same phone, tests, production build, GitHub Pages deployment and standalone PWA installation. Summarize actual implementation, test results, limitations and remaining issues.

Acceptance: a human can start a match against a bot, develop an economy, reshape terrain, construct buildings, choose adjacent spawn cells, recruit and transport units, fight, win and resume a saved match after restarting. At no point may a building and an independently positioned unit occupy the same cell.
