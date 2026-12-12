# Farm and farmland image update · 3.8.1 (16)

Reviewed `ai-report.md` and `visual-fixes-report.md` before editing, on top of commits `c69c675` and `c3195b0`. The update uses the current registered geometry and alpha-preserving masked-PNG workflow. AI, map renderer, production/placement rules and persistence code are unchanged.

| Runtime ID | Supplied source | Integration |
|---|---|---|
| `buildings/farm` | `temp/farm.png` | Shed and entire plow, roof-only player color; neutral metal/wood/black outlines |
| `terrain/farmland` | `temp/farmland.png` | Full wheat terrain resized to 256 × 256 RGBA; opaque, no extra crop or color grading |

Unchanged source files and hashes are archived in `art/farm-update/`. Both supplied images are 1254 × 1254; Farm includes large transparent margins and faint export debris. The meaningful body is extracted with a documented source rectangle `[235,565,1072,1102]`, then fitted proportionally on the shared 256px base/mask canvas. Mask coverage selects neutral pixels only inside the explicit source roof region; the gray plow blade is excluded. Filtered coverage is cleared on transparent pixels and dark contours. Source-atop tinting preserves source alpha for all owners.

Farm uses the current renderer's metadata: scale 0.82, cell baseline 0.88, source baseline 247/256. This maintains the building ground line without changing its one-cell footprint or hit target. The current small Food production badge remains in its existing lane. Farmland remains a terrain/production input rather than a Farm building; the two images are mapped separately.

Reproduce the two replacements after the previous graphics authoring steps:

```sh
python scripts/integrate-farm-images.py
NODE_OPTIONS=--max-old-space-size=256 npm test
NODE_OPTIONS=--max-old-space-size=256 JAVA_TOOL_OPTIONS=-Xmx256m npm run android
python scripts/verify-apk.py
node scripts/review-visuals.mjs dist farm-update
```

Normal builds use the committed authored PNGs and do not rebake them. The recent AI benchmark suites are not rerun for this art-only change; their regression tests remain in the normal test suite. Offscreen renderer captures are not Android/WebView screenshots or touch testing. The APK preserves the current package and private signing identity and does not clear user saves.

Validation completed: **173/173 tests passed**, signed/aligned Android build passed, and `verify-apk.py` confirmed every packaged web asset. The actual MapView was captured on offscreen Skia Canvas at the existing fit, close, terrain, coast, badges, fog and fractional camera settings (`artifacts/visual-review/farm-update-*`). The compact close capture was inspected. Blue/rose comparisons found 5,931 changed roof pixels, zero changes outside the mask, zero changed dark outlines, and zero painted transparent pixels; details are in `artifacts/farm-pixel-checks.json`. Physical Android/WebView review was not performed.
