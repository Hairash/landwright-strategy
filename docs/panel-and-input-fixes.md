# Panel, construction and input fixes — 4.0.6

Every cell, unit and building header reserves a 44px column for its close button, with a minimum 44px header height. Unit stats and abilities wrap within the remaining width, including the Worker's second row. Portrait and close remain separate grid columns. Panel contents scroll independently of the header.

The build header contains six category tabs and the close button, with no terrain title or coordinates. Its background is opaque. The build tray is 210px high with a separate scrolling grid of 68px rows, leaving space for two complete building rows beneath the header. Unavailable construction tiles use the same gray surface and outline, regardless of lock, stock, terrain or placement reason. They use `aria-disabled` and inspection-only handlers rather than native disabled buttons, so tap and long press can always explain the building and its restriction without starting construction.

Scouts retain normal yellow movement highlights and hazard detection, without the green visibility-area overlay. Watchtower range inspection is unchanged. Boarding appears only beside a friendly transport; a transport's Onboard entry appears only beside an appropriate friendly passenger. Existing capacity and action restrictions still apply.

Multiple guilds of the same type can be built, including pending duplicates. Each has an independent research slot. Player-wide duplicate learning and already-learned skill checks remain. Bots can choose a second free guild when the first is busy, while retaining their existing checks against unnecessary duplicate construction.

A guild with pending research has a Cancel learning control. Cancellation removes only that pending research and frees the facility. Starting with 4.0.7, cancellation during the same owner turn refunds its full research cost; later cancellation is non-refundable. Cancellation persists through saves and can be undone through normal Undo eligibility. Completed skills cannot be cancelled. Another guild's research cannot be cancelled.

Construction highlighting checks both the observer's known rules and actual legality. Hidden enemy buildings' exclusion zones, occupied cells and other blocked sites are not advertised as valid building cells. Only the generic “Construction unavailable here” explanation is used for a restriction absent from the known view; no hidden entity, type or position is added to the board. The highlight is the intentional buildability indication requested for hidden construction restrictions. AI decisions continue to use their existing observer-only projection. A precomputed projection can be passed to `buildError` to avoid reconstructing fog memory for every highlighted tile.

Input handling now binds a pointer gesture to its original control. A release that opens or replaces a panel cannot activate a newly exposed building, attack or confirmation button. This also covers duplicate clicks after an action replaces its panel. A new pointer-down immediately starts a new gesture; keyboard activation and intentional internal `.click()` calls remain available. Map releases without a matching active pointer are ignored. Tray actions also check the panel revision and selected cell before running; detached controls cannot execute stale callbacks.

## Verification

Focused tests cover real application handlers for header structure, Scout highlights, cancellation and Undo, unavailable-building long presses, and pointer events through cell → build → confirmation and unit → attack → target flows. Engine and input tests cover parallel guilds, save round trips, cancellation ownership and payment, hidden build restrictions, nearby transports, duplicate/cancelled releases, and bot use of a second research facility. CSS contracts cover reserved close geometry, wrapping and the two-row scrolling grid.

`npm test`: **295 passed**, zero failures. Focused rules/UI run: **25 passed**. Logs are delivered under `artifacts/panel-fixes/` (`release-tests.log` and `focused2.log`). `npm run android`, `python scripts/verify-apk.py`, `apksigner verify --print-certs`, and `zipalign -c 4` passed. The APK contains the exact final distribution, DEX and launcher resources. Version 4.0.6 (25), with the existing signing certificate SHA-256 `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`. Existing artwork hash tests remain in the full suite. Package `app.verdant.frontiers` and its signing identity are preserved; no save schema change is required.

This Termux environment has no browser layout engine or attached Android automation. DOM, event, CSS-contract and packaged-file checks do not constitute a physical WebView layout or device touch test.


## 4.0.7 — same-turn research refunds

Cancel learning now reverses the fixed cost paid by StartResearch when the pending record's `start` matches the owning player's current turn index. The guild is immediately free to restart that skill or select any other eligible skill. Other actions performed after starting research remain intact; this is a targeted cancellation, not a rollback of the whole turn. Undoing cancellation restores the paid, pending research and removes its refund. Cancelled or completed research cannot be refunded again.

The existing `start` field is used, so saved 4.0.6 research is supported without new save fields. The cancellation tooltip shows the refund amount. Automated regressions cover all 29 skill costs, save/reload, repeated start/cancel, eligibility for the same and another skill, unrelated construction, ownership, cancellation Undo and completed research.

4.0.7 verification: `npm test` passed **298 tests**, with zero failures. Logs are delivered in `artifacts/research-refund/tests.log`.

The 4.0.7 (26) signed APK passed `verify-apk.py`, signing verification and ZIP alignment checks. Its package, signing identity, artwork and save schema remain unchanged.


## 4.0.8 — marketplace scrolling

The owned Market and Commercial Exchange use a three-column grid with three visible 56px action rows and vertical scrolling for the remaining goods and permits. Their close/health header stays outside the scroller. The Exchange's production forecast remains above it. Other building and unit trays retain their layouts. Trade limits, prices, license requirements and saves are unchanged.

4.0.8 verification: 21 existing UI/economy DOM checks passed against the final build (`artifacts/marketplace-layout/final-tests.log`). The Android build, packaged-file comparison, signature and ZIP alignment checks passed. Physical WebView layout was not exercised.


## 4.0.9 — marketplace budgets, passenger controls and victory reveal

The active marketplace header shows remaining trades this turn: Market 3, Commercial Exchange 5, derived from `marketLimit` and the building's used-trade count. Buying and selling each reduce it; permit purchases do not. Under-construction markets show zero available trades. The goods scroller preserves its position across updates to the same owned building, including buy/sell and permit purchase. Selecting a different building or reopening the panel starts at the top. The existing three-row vertical layout remains.

Each loaded passenger's owner-colored portrait is its unload control. Selecting it highlights legal destination cells; choosing a cell unloads immediately through the existing command. Blocked unloading still exposes its reason through help. Both land and naval transports have one Disband icon. It opens a portrait chooser containing the carrier and all passengers. The selected unit then uses the existing confirmation: cancelling returns to the chooser, disbanding a passenger removes only that passenger, and disbanding a loaded carrier retains the explicit warning and removes its passengers. Ordinary units retain their direct confirmation and normal Undo behavior.

After any completed result the board view includes all live terrain, units, buildings, landmarks and hazards. This is a view-only override; the save's fog setting, knowledge and winning-action Undo snapshot are unchanged. Reloading a finished save reveals the board again, and undoing a winning attack restores the original fog. Finished boards can also be inspected after a bot victory. During active play all normal player fog and AI projections remain unchanged.

Regression coverage exercises actual Market/Exchange buy/sell/permit handlers, quota reset and scroll position; fully loaded land and naval transports, unloading, chooser cancellation, passenger-only disband, whole-carrier disband and Undo; victory reload, human and bot postgame inspection, and restoration of fog on Undo. Pure view checks verify full-board contents without mutation and preserve ordinary fog and bot-only spectator behavior. Physical WebView geometry/touch verification remains unavailable in this environment.

4.0.9 verification: the focused rules/UI run passed 33 checks; full `npm test` passed **303 tests**, zero failures, including final bot-victory inspection. Logs are delivered in `artifacts/transport-market-victory/` (`focused.log` and `release-tests.log`).

The 4.0.9 (28) APK passed `npm run android`, `verify-apk.py`, signing verification and ZIP alignment checks. Package `app.verdant.frontiers` and its existing signing identity are preserved. No gameplay-rule, artwork or save-schema changes were required.
