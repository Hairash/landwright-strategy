# Portrait update and field school — 1.1.0

The 1.1.0 version introduced a vertical layout: player and resources, tutorial instruction when practicing, map, a separate scrollable action tray, then turn controls. The action tray never overlays the map. The Android host requests sensor portrait, and the PWA manifest requests portrait. Menus are single-column. Maps initially focus on the player's headquarters; Fit still shows the whole board, including large maps on narrow screens. Resizing preserves the map's focal point.

Choose **Play tutorial · 9 short scenarios** from the main menu. All scenarios are immediately available and replayable. Each uses the normal validated game engine on a small, purpose-built 12×12 practice board with a passive opponent. There are no bots or hot-seat interruptions in practice. Pressing End turn legally passes the practice opponent and returns control to you.

| Scenario | Actions and achievable goal |
| --- | --- |
| 1. Move a unit | Move a worker one tile, then reach a second marker using its remaining movement. |
| 2. Place a building | Place a lumber mill beside two forests, then end turn to activate it and collect 4 wood. |
| 3. Follow the resources | End turn: a mine extracts 2 ore, a smelter makes 1 metal. Exchange that metal for 1 gold at the market. |
| 4. Recruit a worker | Pay 4 food, choose the marked adjacent HQ spawn, then end turn to receive one worker there. |
| 5. Grow more food | Make farmland on the worker's own tile. End turn to finish it and collect 4 food (2 farm + 2 HQ). |
| 6. Fight a unit | Select a fighter, preview its attack, and defeat an adjacent worker with 2 damage. |
| 7. Break a wall | Deal 4 siege damage from range 2, end turn to refresh, then destroy the wall with a second attack. |
| 8. Carry a passenger | Board a worker, drive a transport two tiles, then choose the marked unloading tile. The worker remains inactive until its next turn. |
| 9. Capture a landmark | Enter the marked landmark with a fighter to claim it. The completion card briefly explains the match's five-round territorial goal. |

Only one short instruction and one concrete goal appear at a time. A gold ring marks the target tile; relevant action buttons and End turn are outlined in gold. **Show me** centers the target and selects the relevant entity or empty build tile; it does not execute the command. Unrelated contextual actions are hidden in practice. Wrong commands cannot spend resources or leave the scenario unwinnable. Completion is detected from actual engine state, never from merely opening an explanation or pressing Next.

Scenario completion opens a short success card with Next scenario, Replay and All scenarios. The scenario list shows completed checks and a Resume lesson button. Pause offers restart, scenario list and main menu. Every successful practice action stores the current scenario, step and full board atomically in IndexedDB under `tutorial-v1`. Campaign saves remain under `autosave`; campaign save format and app origin are unchanged. Returning to the main menu or backgrounding from there cannot replace a campaign with a practice board.

The APK is version 1.1.0, version code 2, using the existing package and signing identity. Installing it as an update should retain app storage. Do not uninstall the existing app to update it.


## V2 changes

The default is now landscape as requested in brief-v2.md; portrait remains usable. Scenario 3 uses two metal per licensed sale; scenario 5 teaches the 2-wood, three-interval farmland rule and 1-food farm output; scenario 9 includes holding a trained fighter until the next turn. Practice prerequisites are preset to keep each lesson focused. Classic active practice boards restart their selected scenario under the updated goals; completed marks and the separate regular campaign remain intact.
