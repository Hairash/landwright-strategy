# Calm terrain and meaningful building colors · 3.5.0 (12)

User brief: make all terrain much less bright, contrasty and intense than units, buildings and traps. Regenerate buildings to replace arbitrary player-colored strips with coherent architectural surfaces such as whole roofs or bases. Use a small corner flag when no suitable surface exists. Apply player color dynamically during the game.

Implementation: separately grade all nine terrain PNGs; redraw the building authoring sheet with deliberate magenta ownership surfaces; extract explicit base/mask layers for all 90 building states; add real cloth flags where needed. Both map and UI resolve masks dynamically with the current owner palette, caching results per ID/owner. Neutral architecture, product symbols, medical crosses, water and outlines remain independent of ownership.

The new imagegen source derives from the user-supplied 20-building sheet. Its original layout and sprite family are preserved. Missing exact building types retain their documented resource-emblem composites. `art/tilesets/buildings-painted.prompt.txt` records the generation brief; source hashes are in `art/tilesets/sources.json`.

Validation: 139 tests passed, including every building's runtime mask, preview parity, owner-independent alpha geometry, preserved neutral materials, full inventory and terrain channel limits. Android build, signature/alignment and complete APK web-asset comparison are required for delivery. Generated board/contact sheets are visual art proofs, not app screenshots. No physical Android installation or touch test was performed during this update.
