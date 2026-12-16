# Action targeting and unit management — 4.0.3 (22)

Adjacent and combat actions now have one consistent flow: select the unit or facility, press the action, then tap an eligible cell to apply immediately. Cancel leaves the action without spending resources or actions. Movement retains its direct tap-to-move flow.

`src/ui/target-actions.ts` groups per-cell commands into action cards and validates choices with `previewCommand` on the observer projection. Boarding, transport-side onboarding, unloading, bridge construction, mountain demolition, barricades, traps, bombs, improvement removal, Apothecary actions and hospital healing share this path. Target cells are highlighted only while choosing that action. Recruitment and replacement spawns also commit directly when chosen. Known entry hazards are described before selecting a spawn/unload cell; movement hazard warnings remain.

Attack is now an explicit action followed by a red legal target. The old cell-tap confirmation overlays are removed, avoiding the flashing-confirmation path. Disabled, spent, working, remembered and out-of-range targets are excluded through shared command validation rather than separate UI approximations. Hold a legal combat target for its forecast; hold a bombardment/bomb cell to inspect the cross. Selection clears after boarding and disbanding, avoiding an unrelated terrain construction menu.

Warships can bombard **any currently visible cell within range 3**, including empty cells, friendly cells and land. The command still requires ammunition and an unused active Warship, charges one Explosive, damages units only, applies cover at the center, splash and friendly fire as before. Bots also consider visible empty centers adjacent to known enemies; they do not inspect hidden occupants. Unload has no follow-up confirmation.

Combat undo restores the entire pre-command snapshot, including casualties, passengers, retaliation, Guardian charges, ammo, knowledge and actions. Normal known HP/death updates no longer count as exploration just because vision-memory fingerprints changed. Newly discovered terrain/enemy units or concealed protection/hazards still block undo. A winning attack can be undone from the victory dialog; turn boundaries and bot actions remain non-undoable. Save schema stays 4, and attack-undo snapshots survive JSON save round trips.

The spent-movement hourglass (`status/exhausted`) is no longer drawn on map units. Other status indicators remain. Landmark selection and long press describe actual v4 bonuses: `granary` +2 Food, `quarry` +2 Ore, `trading` +1 Gold, `grove` +2 Wood per owner turn; `tower` vision radius 5. All count toward territorial victory. Existing subtype/art mappings are unchanged.

Construction cards show the actual block reason in their text and help. Missing technology shows a lock with the skill and teaching facility named; missing operational facilities and other prerequisites are explained. When resources alone are insufficient, the badge is crossed Gold instead of a lock. Existing terrain, adjacency and hidden-information placement checks are preserved.

Every owned unit has Disband, including spent or disabled units. Transports also list individual passenger disband controls. Disband has no resource refund and cancels that unit's work/capture. Disbanding a loaded transport also removes its passengers, clearly stated in the in-game confirmation. It is an owner-validated shared command and supports ordinary single-action undo. No schema migration, art replacement or balance/cost changes are required.

Tutorial instructions and UI tests follow the new Attack/Board/Unload flows. The main-menu title/crest description also now show Landwright/lighthouse, completing the earlier branding change.

## Verification

`npm test`: **274 passed, 0 failed**. A final refinement distinguishes physical placement constraints (such as adjacent water) from technology locks; all **14 UI tests passed** again after it.

Focused command and real Happy DOM UI tests cover immediate target selection, cancellation/no premature command, boarding selection clearing, unloading without confirmation, traps/bombs, empty-cell bombardment, valid-only attack highlights, combat previews, undo under fog/save round trips/victory, hidden Guardian discovery, disband and construction/landmark information. The actual canvas-renderer test checks that a unit at zero movement no longer draws `status/exhausted`. Existing offline, art, gameplay, bot, save and tutorial regressions remain in the full suite. The signed Android build passed signature/alignment checks; `python scripts/verify-apk.py` confirmed all packaged web bytes match the final production distribution and the launcher/DEX resources are present. Signing certificate identity is unchanged. Physical-device touch/playtesting is not available in this environment.
